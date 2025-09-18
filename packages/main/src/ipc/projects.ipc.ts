import { ipcMain, dialog } from 'electron';
import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';
import { getMainWindow } from '../main';

interface Project {
  id: string;
  name: string;
  path: string;
  type: 'webapp' | 'api' | 'fullstack' | 'mobile' | 'desktop' | 'library' | 'default';
  status: 'active' | 'sleeping' | 'archived';
  lastOpened: Date;
  createdAt: Date;
  resources?: {
    cpu?: number;
    memory?: number;
  };
}

// In-memory storage for now (will move to persistent storage later)
let projects: Project[] = [
  {
    id: 'demo-1',
    name: 'Project Nexus',
    path: '/Users/erwinmaasbach/Documents/SpecAgent/specagent',
    type: 'fullstack',
    status: 'active',
    lastOpened: new Date(),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    resources: { cpu: 12, memory: 256 }
  },
  {
    id: 'demo-2',
    name: 'API Gateway',
    path: '/projects/api-gateway',
    type: 'api',
    status: 'sleeping',
    lastOpened: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    resources: { cpu: 5, memory: 128 }
  }
];

let currentProjectId: string | null = 'demo-1';

// Track if handlers are already registered
let handlersRegistered = false;

export function registerProjectHandlers() {
  console.log('[PROJECTS IPC] registerProjectHandlers called');
  if (handlersRegistered) {
    console.warn('[PROJECTS IPC] Project handlers already registered, skipping...');
    return;
  }
  handlersRegistered = true;
  console.log('[PROJECTS IPC] Registering project handlers...');

  try {
    // List all projects
    ipcMain.handle('projects:list', async () => {
      return projects;
    });

  // Get current project
  ipcMain.handle('projects:current', async () => {
    return projects.find(p => p.id === currentProjectId) || null;
  });

  // Create new project
  // DISABLED: Using the handler in agents.ipc.ts instead
  /* ipcMain.handle('projects:create', async (_, params: {
    name: string;
    type: Project['type'];
    path?: string;
  }) => {
    // If no path provided, use default workspace
    const projectPath = params.path || path.join(
      process.env.HOME || process.env.USERPROFILE || '',
      'SpecAgent',
      'projects',
      params.name.toLowerCase().replace(/\s+/g, '-')
    );

    // Create project directory if it doesn't exist
    try {
      await fs.mkdir(projectPath, { recursive: true });
    } catch (error) {
      console.error('Failed to create project directory:', error);
    }

    const newProject: Project = {
      id: crypto.randomUUID(),
      name: params.name,
      path: projectPath,
      type: params.type,
      status: 'active',
      lastOpened: new Date(),
      createdAt: new Date()
    };

    projects.push(newProject);
    currentProjectId = newProject.id;

    // Notify renderer of project change
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('projects:changed', newProject);
    }

    return newProject;
  }); */

  // Switch project
  ipcMain.handle('projects:switch', async (_, projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    currentProjectId = projectId;
    project.lastOpened = new Date();
    project.status = 'active';

    // Update other projects to sleeping
    projects.forEach(p => {
      if (p.id !== projectId && p.status === 'active') {
        p.status = 'sleeping';
      }
    });

    // Notify renderer
    const mainWindow = getMainWindow();
    if (mainWindow) {
      mainWindow.webContents.send('projects:switched', project);
    }

    return project;
  });

  // Update project
  ipcMain.handle('projects:update', async (_, projectId: string, updates: Partial<Project>) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    Object.assign(project, updates);
    return project;
  });

  // Delete project
  ipcMain.handle('projects:delete', async (_, projectId: string) => {
    const index = projects.findIndex(p => p.id === projectId);
    if (index === -1) {
      throw new Error('Project not found');
    }

    projects.splice(index, 1);
    
    if (currentProjectId === projectId) {
      currentProjectId = projects[0]?.id || null;
    }

    return true;
  });

  // Select directory dialog
  ipcMain.handle('projects:selectDirectory', async () => {
    const mainWindow = getMainWindow();
    if (!mainWindow) return null;

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select Project Directory'
    });

    if (result.canceled) {
      return null;
    }

    return result.filePaths[0];
  });
  } catch (error) {
    // If handlers are already registered, this is likely due to hot reload
    // or a duplicate call during initialization. The guard above should
    // prevent this, but we catch it just in case.
    console.warn('[PROJECTS IPC] Error registering handlers:', error);
  }
}