import * as fs from 'fs/promises';
import * as path from 'path';
import { app } from 'electron';
import { EventEmitter } from 'events';
import { PrismaClient } from '@prisma/client';
import { DatabaseService } from '../database';

export interface ProjectConfig {
  id: string;
  name: string;
  path: string;
  createdAt: string;
  lastOpened: string;
  dbPort?: number;
  version: string;
}

export interface ProjectState {
  isInitialized: boolean;
  config?: ProjectConfig;
  error?: string;
}

export interface AppConfig {
  currentProjectId?: string;
  recentProjects: ProjectConfig[];
  maxRecentProjects: number;
}

export class ProjectManager extends EventEmitter {
  private appConfigPath: string;
  private appConfig: AppConfig;
  private currentProject?: ProjectConfig;
  private prismaClient?: PrismaClient;
  private databaseService: DatabaseService;

  constructor() {
    super();
    // Store app config in userData directory
    this.appConfigPath = path.join(app.getPath('userData'), 'config.json');
    this.appConfig = {
      recentProjects: [],
      maxRecentProjects: 10
    };
    this.databaseService = new DatabaseService();
    
    // Forward database events
    this.databaseService.on('database:ready', (projectPath) => {
      console.log(`[PROJECT MANAGER] Database ready for: ${projectPath}`);
      this.emit('database:ready', projectPath);
    });
  }

  /**
   * Initialize the project manager
   */
  async initialize(): Promise<void> {
    await this.loadAppConfig();
    
    // If there was a current project, try to reopen it
    if (this.appConfig.currentProjectId) {
      const project = this.appConfig.recentProjects.find(
        p => p.id === this.appConfig.currentProjectId
      );
      if (project) {
        try {
          await this.openProject(project.path);
        } catch (error) {
          console.error('Failed to reopen previous project:', error);
        }
      }
    }
  }

  /**
   * Check if a directory is a SpecAgent project
   */
  async checkProjectState(projectPath: string): Promise<ProjectState> {
    try {
      const superspecPath = path.join(projectPath, '.superspec');
      const configPath = path.join(superspecPath, 'config.json');

      // Check if .superspec exists
      try {
        await fs.access(superspecPath);
      } catch {
        return { isInitialized: false };
      }

      // Try to load config
      try {
        const configData = await fs.readFile(configPath, 'utf-8');
        const config = JSON.parse(configData) as ProjectConfig;
        return { 
          isInitialized: true, 
          config 
        };
      } catch (error) {
        return { 
          isInitialized: false, 
          error: 'Invalid project configuration' 
        };
      }
    } catch (error) {
      return { 
        isInitialized: false, 
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Initialize a new project
   */
  async initializeProject(projectPath: string, projectName: string): Promise<ProjectConfig> {
    const projectId = this.generateProjectId();
    const superspecPath = path.join(projectPath, '.superspec');
    
    // Create directory structure
    await this.createProjectStructure(projectPath);

    // Create project config
    const config: ProjectConfig = {
      id: projectId,
      name: projectName,
      path: projectPath,
      createdAt: new Date().toISOString(),
      lastOpened: new Date().toISOString(),
      version: '1.0.0'
    };

    // Save config
    const configPath = path.join(superspecPath, 'config.json');
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));

    // Add to .gitignore
    await this.updateGitignore(projectPath);
    
    // Initialize database
    await this.databaseService.initializeProject(projectPath);

    // Add to recent projects
    await this.addToRecentProjects(config);

    this.emit('projectInitialized', config);
    
    return config;
  }

  /**
   * Open an existing project
   */
  async openProject(projectPath: string): Promise<ProjectConfig> {
    const state = await this.checkProjectState(projectPath);
    
    if (!state.isInitialized || !state.config) {
      throw new Error('Not a valid SpecAgent project');
    }

    // Close current project if any
    if (this.currentProject) {
      await this.closeCurrentProject();
    }

    this.currentProject = state.config;
    this.appConfig.currentProjectId = state.config.id;
    
    // Update last opened
    state.config.lastOpened = new Date().toISOString();
    const configPath = path.join(projectPath, '.superspec', 'config.json');
    await fs.writeFile(configPath, JSON.stringify(state.config, null, 2));

    // Update app config
    await this.addToRecentProjects(state.config);
    await this.saveAppConfig();
    
    // Connect to database
    await this.databaseService.connectProject(projectPath);

    this.emit('projectOpened', state.config);
    
    return state.config;
  }

  /**
   * Close the current project
   */
  async closeCurrentProject(): Promise<void> {
    if (!this.currentProject) {
      return;
    }

    const projectPath = this.currentProject.path;
    
    // Close database connection if any
    if (this.prismaClient) {
      await this.prismaClient.$disconnect();
      this.prismaClient = undefined;
    }
    
    // Disconnect database service
    await this.databaseService.disconnectProject(projectPath);

    this.emit('projectClosed', this.currentProject);
    
    this.currentProject = undefined;
    this.appConfig.currentProjectId = undefined;
    await this.saveAppConfig();
  }

  /**
   * Get current project
   */
  getCurrentProject(): ProjectConfig | undefined {
    return this.currentProject;
  }

  /**
   * Get recent projects
   */
  getRecentProjects(): ProjectConfig[] {
    return this.appConfig.recentProjects;
  }
  
  /**
   * Get database service
   */
  getDatabaseService(): DatabaseService {
    return this.databaseService;
  }

  /**
   * Remove a project from recent projects
   */
  async removeFromRecentProjects(projectId: string): Promise<void> {
    this.appConfig.recentProjects = this.appConfig.recentProjects.filter(
      p => p.id !== projectId
    );
    await this.saveAppConfig();
  }

  /**
   * Create project directory structure
   */
  private async createProjectStructure(projectPath: string): Promise<void> {
    const dirs = [
      '.superspec',
      '.superspec/postgres',
      '.superspec/postgres/data',
      '.superspec/cache',
      'specs',
      'specs/northstar',
      'specs/prd',
      'specs/theme',
      'specs/feature',
      'specs/story'
    ];

    for (const dir of dirs) {
      await fs.mkdir(path.join(projectPath, dir), { recursive: true });
    }
  }

  /**
   * Update .gitignore
   */
  private async updateGitignore(projectPath: string): Promise<void> {
    const gitignorePath = path.join(projectPath, '.gitignore');
    let content = '';

    try {
      content = await fs.readFile(gitignorePath, 'utf-8');
    } catch {
      // File doesn't exist, that's ok
    }

    // Check if .superspec is already in gitignore
    if (!content.includes('.superspec')) {
      content += '\n# SpecAgent local data\n.superspec/\n';
      await fs.writeFile(gitignorePath, content);
    }
  }

  /**
   * Add project to recent projects
   */
  private async addToRecentProjects(config: ProjectConfig): Promise<void> {
    // Remove if already exists (to move to top)
    this.appConfig.recentProjects = this.appConfig.recentProjects.filter(
      p => p.id !== config.id
    );

    // Add to beginning
    this.appConfig.recentProjects.unshift(config);

    // Limit size
    if (this.appConfig.recentProjects.length > this.appConfig.maxRecentProjects) {
      this.appConfig.recentProjects = this.appConfig.recentProjects.slice(
        0, 
        this.appConfig.maxRecentProjects
      );
    }
  }

  /**
   * Load app configuration
   */
  private async loadAppConfig(): Promise<void> {
    try {
      const data = await fs.readFile(this.appConfigPath, 'utf-8');
      this.appConfig = { 
        ...this.appConfig, 
        ...JSON.parse(data) 
      };
    } catch {
      // File doesn't exist or invalid, use defaults
    }
  }

  /**
   * Save app configuration
   */
  private async saveAppConfig(): Promise<void> {
    const dir = path.dirname(this.appConfigPath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(
      this.appConfigPath, 
      JSON.stringify(this.appConfig, null, 2)
    );
  }

  /**
   * Generate unique project ID
   */
  private generateProjectId(): string {
    return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get project database path
   */
  getProjectDbPath(projectPath: string): string {
    return path.join(projectPath, '.superspec', 'postgres');
  }

  /**
   * Get project specs path
   */
  getProjectSpecsPath(projectPath: string): string {
    return path.join(projectPath, 'specs');
  }
}