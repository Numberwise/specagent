import { EventEmitter } from 'events';
import { getDB } from './db.js';
import { dockerService } from './docker.js';
import path from 'path';
import fs from 'fs/promises';

export type ProjectType = 'greenfield' | 'brownfield';
export type ContainerStrategy = 'shared' | 'isolated';
export type ProjectStatus = 'active' | 'sleeping' | 'archived';

export interface DependencyMap {
  node?: string;
  python?: string;
  go?: string;
  rust?: string;
  [key: string]: string | undefined;
}

export interface ResourceConfig {
  memoryLimit: string;
  cpuLimit: string;
  diskLimit?: string;
}

export interface Project {
  id: string;
  name: string;
  path: string;
  type: ProjectType;
  containerStrategy: ContainerStrategy;
  dependencies: DependencyMap;
  status: ProjectStatus;
  lastActive: Date;
  resourceLimits?: ResourceConfig;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
}

export interface CreateProjectInput {
  name: string;
  path: string;
  type: ProjectType;
  containerStrategy?: ContainerStrategy;
  dependencies?: DependencyMap;
  resourceLimits?: ResourceConfig;
  metadata?: Record<string, any>;
}

export class ProjectRegistry extends EventEmitter {
  private static instance: ProjectRegistry;
  private activeProjectId: string | null = null;
  private projectStateCache: Map<string, any> = new Map();

  private constructor() {
    super();
  }

  static getInstance(): ProjectRegistry {
    if (!ProjectRegistry.instance) {
      ProjectRegistry.instance = new ProjectRegistry();
    }
    return ProjectRegistry.instance;
  }

  async createProject(input: CreateProjectInput): Promise<Project> {
    const db = getDB();
    
    // Validate project path
    try {
      const stats = await fs.stat(input.path);
      if (!stats.isDirectory()) {
        throw new Error('Project path must be a directory');
      }
    } catch (error) {
      if ((error as any).code === 'ENOENT') {
        // Create directory if it doesn't exist for greenfield projects
        if (input.type === 'greenfield') {
          await fs.mkdir(input.path, { recursive: true });
        } else {
          throw new Error('Project path does not exist');
        }
      } else {
        throw error;
      }
    }

    const project = await db.project.create({
      data: {
        name: input.name,
        path: input.path,
        type: input.type,
        containerStrategy: input.containerStrategy || 'shared',
        dependencies: JSON.stringify(input.dependencies || {}),
        status: 'active',
        lastActive: new Date(),
        resourceLimits: input.resourceLimits ? JSON.stringify(input.resourceLimits) : null,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null
      }
    });

    const result = this.serializeProject(project);
    
    // Create isolated container if needed
    if (result.containerStrategy === 'isolated') {
      await dockerService.createProjectContainer(result.id, result.path);
    }

    this.emit('project:created', result);
    return result;
  }

  async getProject(id: string): Promise<Project | null> {
    const db = getDB();
    const project = await db.project.findUnique({ where: { id } });
    
    if (!project) return null;
    
    return this.serializeProject(project);
  }

  async getActiveProject(): Promise<Project | null> {
    if (!this.activeProjectId) return null;
    return this.getProject(this.activeProjectId);
  }

  async listProjects(status?: ProjectStatus): Promise<Project[]> {
    const db = getDB();
    const where = status ? { status } : {};
    
    const projects = await db.project.findMany({
      where,
      orderBy: { lastActive: 'desc' }
    });

    return projects.map(p => this.serializeProject(p));
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const db = getDB();
    
    const updateData: any = {
      updatedAt: new Date()
    };

    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.containerStrategy !== undefined) updateData.containerStrategy = updates.containerStrategy;
    if (updates.dependencies !== undefined) updateData.dependencies = JSON.stringify(updates.dependencies);
    if (updates.resourceLimits !== undefined) updateData.resourceLimits = JSON.stringify(updates.resourceLimits);
    if (updates.metadata !== undefined) updateData.metadata = JSON.stringify(updates.metadata);

    const project = await db.project.update({
      where: { id },
      data: updateData
    });

    const result = this.serializeProject(project);
    this.emit('project:updated', result);
    return result;
  }

  async switchProject(projectId: string): Promise<void> {
    const project = await this.getProject(projectId);
    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }

    // Save current project state if exists
    if (this.activeProjectId) {
      await this.saveProjectState(this.activeProjectId);
    }

    // Update project status
    await this.updateProject(projectId, {
      status: 'active',
      lastActive: new Date()
    });

    // If switching from another project, put it to sleep
    if (this.activeProjectId && this.activeProjectId !== projectId) {
      await this.sleepProject(this.activeProjectId);
    }

    this.activeProjectId = projectId;
    
    // Restore project state
    await this.restoreProjectState(projectId);

    // Start container if isolated
    if (project.containerStrategy === 'isolated') {
      await dockerService.startContainer(projectId);
    }

    this.emit('project:switched', project);
  }

  async sleepProject(projectId: string): Promise<void> {
    const project = await this.getProject(projectId);
    if (!project) return;

    // Save project state
    await this.saveProjectState(projectId);

    // Update status
    await this.updateProject(projectId, { status: 'sleeping' });

    // Stop isolated container if exists
    if (project.containerStrategy === 'isolated') {
      await dockerService.stopContainer(projectId);
    }

    this.emit('project:sleeping', project);
  }

  async archiveProject(projectId: string): Promise<void> {
    const project = await this.getProject(projectId);
    if (!project) return;

    // Save final state
    await this.saveProjectState(projectId);

    // Create archive
    const archivePath = path.join(
      path.dirname(project.path),
      `.${project.name}-archive-${Date.now()}.tar.gz`
    );

    // Archive project files (simplified - in production would use proper archiving)
    await this.createProjectArchive(project.path, archivePath);

    // Update status
    await this.updateProject(projectId, {
      status: 'archived',
      metadata: { ...project.metadata, archivePath }
    });

    // Remove from active cache
    this.projectStateCache.delete(projectId);

    // Stop and remove container if isolated
    if (project.containerStrategy === 'isolated') {
      await dockerService.stopContainer(projectId);
      // In production, would also remove the container
    }

    this.emit('project:archived', project);
  }

  async deleteProject(projectId: string): Promise<void> {
    const project = await this.getProject(projectId);
    if (!project) return;

    // Archive first if not already archived
    if (project.status !== 'archived') {
      await this.archiveProject(projectId);
    }

    // Delete from database
    const db = getDB();
    await db.project.delete({ where: { id: projectId } });

    this.emit('project:deleted', projectId);
  }

  async analyzeProject(projectPath: string): Promise<{
    type: ProjectType;
    dependencies: DependencyMap;
    suggestedStrategy: ContainerStrategy;
    conflicts?: string[];
  }> {
    const analysis = {
      type: 'brownfield' as ProjectType,
      dependencies: {} as DependencyMap,
      suggestedStrategy: 'shared' as ContainerStrategy,
      conflicts: [] as string[]
    };

    try {
      // Check for various project files
      const files = await fs.readdir(projectPath);
      
      // Node.js detection
      if (files.includes('package.json')) {
        const packageJson = JSON.parse(
          await fs.readFile(path.join(projectPath, 'package.json'), 'utf-8')
        );
        analysis.dependencies.node = packageJson.engines?.node || 'latest';
      }

      // Python detection
      if (files.includes('requirements.txt') || files.includes('pyproject.toml')) {
        analysis.dependencies.python = '3.11';
      }

      // Go detection
      if (files.includes('go.mod')) {
        const goMod = await fs.readFile(path.join(projectPath, 'go.mod'), 'utf-8');
        const goVersion = goMod.match(/go (\d+\.\d+)/)?.[1];
        analysis.dependencies.go = goVersion || 'latest';
      }

      // Rust detection
      if (files.includes('Cargo.toml')) {
        analysis.dependencies.rust = 'latest';
      }

      // Docker detection - might need isolation
      if (files.includes('Dockerfile') || files.includes('docker-compose.yml')) {
        analysis.suggestedStrategy = 'isolated';
        analysis.conflicts.push('Project has existing Docker configuration');
      }

      // Check if it's a new project
      if (files.length === 0 || (files.length === 1 && files[0] === '.git')) {
        analysis.type = 'greenfield';
      }

    } catch (error) {
      console.error('Project analysis error:', error);
    }

    return analysis;
  }

  private async saveProjectState(projectId: string): Promise<void> {
    // In production, this would save:
    // - Open files and cursor positions
    // - Terminal history
    // - Running processes
    // - Environment variables
    // - Git branch and uncommitted changes
    
    const state = {
      projectId,
      timestamp: new Date(),
      // ... collect state data
    };

    this.projectStateCache.set(projectId, state);
  }

  private async restoreProjectState(projectId: string): Promise<void> {
    const state = this.projectStateCache.get(projectId);
    if (!state) return;

    // In production, this would restore:
    // - Open files
    // - Terminal sessions
    // - Environment
    // etc.
  }

  private async createProjectArchive(sourcePath: string, archivePath: string): Promise<void> {
    // Simplified - in production would use proper tar/gzip
    // For now, just create a marker file
    await fs.writeFile(archivePath, `Archive of ${sourcePath} created at ${new Date()}`);
  }

  private serializeProject(dbProject: any): Project {
    return {
      id: dbProject.id,
      name: dbProject.name,
      path: dbProject.path,
      type: dbProject.type as ProjectType,
      containerStrategy: dbProject.containerStrategy as ContainerStrategy,
      dependencies: JSON.parse(dbProject.dependencies || '{}'),
      status: dbProject.status as ProjectStatus,
      lastActive: dbProject.lastActive,
      resourceLimits: dbProject.resourceLimits ? JSON.parse(dbProject.resourceLimits) : undefined,
      createdAt: dbProject.createdAt,
      updatedAt: dbProject.updatedAt,
      metadata: dbProject.metadata ? JSON.parse(dbProject.metadata) : undefined
    };
  }

  async getResourceUsage(): Promise<Map<string, any>> {
    const usage = new Map<string, any>();
    const projects = await this.listProjects('active');

    for (const project of projects) {
      if (project.containerStrategy === 'isolated') {
        const containerUsage = await dockerService.getResourceUsage(project.id);
        if (containerUsage) {
          usage.set(project.id, containerUsage);
        }
      }
    }

    // For shared container projects, get aggregated usage
    const sharedUsage = await dockerService.getResourceUsage();
    if (sharedUsage) {
      usage.set('shared', sharedUsage);
    }

    return usage;
  }

  cleanup(): void {
    this.removeAllListeners();
    this.projectStateCache.clear();
  }
}

export const projectRegistry = ProjectRegistry.getInstance();