import { ipcMain, dialog } from 'electron';
import { ProjectManager } from './project-manager';

export class ProjectAPI {
  constructor(private projectManager: ProjectManager) {
    this.setupHandlers();
  }

  private setupHandlers(): void {
    // Check project state
    ipcMain.handle('project:checkState', async (_, projectPath: string) => {
      return this.projectManager.checkProjectState(projectPath);
    });

    // Initialize project
    ipcMain.handle('project:initialize', async (_, projectPath: string, projectName: string) => {
      return this.projectManager.initializeProject(projectPath, projectName);
    });

    // Open project
    ipcMain.handle('project:open', async (_, projectPath: string) => {
      return this.projectManager.openProject(projectPath);
    });

    // Close current project
    ipcMain.handle('project:close', async () => {
      await this.projectManager.closeCurrentProject();
    });

    // Get current project
    ipcMain.handle('project:getCurrent', async () => {
      return this.projectManager.getCurrentProject();
    });

    // Get recent projects
    ipcMain.handle('project:getRecent', async () => {
      return this.projectManager.getRecentProjects();
    });

    // Remove from recent
    ipcMain.handle('project:removeRecent', async (_, projectId: string) => {
      await this.projectManager.removeFromRecentProjects(projectId);
    });

    // Show folder picker dialog
    ipcMain.handle('project:selectFolder', async () => {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory']
      });
      
      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      
      return result.filePaths[0];
    });
    
    // Compatibility handlers for existing projectStore
    ipcMain.handle('projects:list', async () => {
      // Return all projects (recent + current)
      const recent = await this.projectManager.getRecentProjects();
      const current = await this.projectManager.getCurrentProject();
      const all = [...recent];
      if (current && !all.some(p => p.id === current.id)) {
        all.push(current);
      }
      return all.map(p => ({
        ...p,
        type: 'default' as const,
        status: 'active' as const,
        lastOpened: new Date(p.lastOpened),
        createdAt: new Date(p.createdAt)
      }));
    });
    
    ipcMain.handle('projects:current', async () => {
      const current = await this.projectManager.getCurrentProject();
      if (!current) return null;
      return {
        ...current,
        type: 'default' as const,
        status: 'active' as const,
        lastOpened: new Date(current.lastOpened),
        createdAt: new Date(current.createdAt)
      };
    });
    
    ipcMain.handle('projects:switch', async (_, projectId: string) => {
      const recent = await this.projectManager.getRecentProjects();
      const project = recent.find(p => p.id === projectId);
      if (project) {
        await this.projectManager.openProject(project.path);
        return {
          ...project,
          type: 'default' as const,
          status: 'active' as const,
          lastOpened: new Date(project.lastOpened),
          createdAt: new Date(project.createdAt)
        };
      }
      throw new Error('Project not found');
    });
    
    ipcMain.handle('projects:create', async (_, params: {
      name: string;
      type: string;
      path?: string;
    }) => {
      // For new projects, we'll need to select a folder first
      const projectPath = params.path;
      if (!projectPath) {
        throw new Error('Project path is required');
      }
      
      const config = await this.projectManager.initializeProject(projectPath, params.name);
      return {
        ...config,
        type: params.type || 'default',
        status: 'active' as const,
        lastOpened: new Date(config.lastOpened),
        createdAt: new Date(config.createdAt),
        resources: {}
      };
    });
    
    ipcMain.handle('projects:update', async (_, projectId: string, updates: any) => {
      // For now, just return the updates merged with the existing project
      const recent = await this.projectManager.getRecentProjects();
      const project = recent.find(p => p.id === projectId);
      if (project) {
        return { 
          ...project, 
          ...updates,
          lastOpened: new Date(project.lastOpened),
          createdAt: new Date(project.createdAt)
        };
      }
      throw new Error('Project not found');
    });
    
    ipcMain.handle('projects:delete', async (_, projectId: string) => {
      await this.projectManager.removeFromRecentProjects(projectId);
      return true;
    });
    
    ipcMain.handle('projects:selectDirectory', async () => {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory']
      });
      
      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      
      return result.filePaths[0];
    });
  }

  // Forward events to renderer
  setupEventForwarding(window: Electron.BrowserWindow): void {
    this.projectManager.on('projectInitialized', (config) => {
      window.webContents.send('project:initialized', config);
    });

    this.projectManager.on('projectOpened', (config) => {
      window.webContents.send('project:opened', config);
    });

    this.projectManager.on('projectClosed', (config) => {
      window.webContents.send('project:closed', config);
    });
  }
}