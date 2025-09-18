import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import type {
  ListFilesArgs,
  ReadFileArgs,
  WatchDirArgs,
  RepoPathArgs,
  GitDiffArgs,
  CreateTerminalArgs,
  TerminalDataArgs,
  ResizeTerminalArgs,
  KillTerminalArgs,
  StartRunArgs,
  GetRunArgs,
  Settings
} from '@specagent/shared';

// Typed API exposed to renderer
const api = {
  // File operations
  files: {
    list: (args: ListFilesArgs) => ipcRenderer.invoke('files:list', args),
    read: (args: ReadFileArgs) => ipcRenderer.invoke('files:read', args),
    watchStart: (args: WatchDirArgs) => ipcRenderer.invoke('files:watch:start', args),
    watchStop: () => ipcRenderer.invoke('files:watch:stop'),
    onChanged: (callback: (event: any) => void) => {
      const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
      ipcRenderer.on('files:changed', subscription);
      return () => ipcRenderer.removeListener('files:changed', subscription);
    }
  },

  // Git operations
  git: {
    branches: (args: RepoPathArgs) => ipcRenderer.invoke('git:branches', args),
    status: (args: RepoPathArgs) => ipcRenderer.invoke('git:status', args),
    diff: (args: GitDiffArgs) => ipcRenderer.invoke('git:diff', args)
  },

  // Terminal operations
  terminal: {
    create: (args: CreateTerminalArgs) => ipcRenderer.invoke('terminal:create', args),
    write: (args: TerminalDataArgs) => ipcRenderer.invoke('terminal:write', args),
    resize: (args: ResizeTerminalArgs) => ipcRenderer.invoke('terminal:resize', args),
    kill: (args: KillTerminalArgs) => ipcRenderer.invoke('terminal:kill', args),
    onData: (callback: (data: any) => void) => {
      const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
      ipcRenderer.on('terminal:data', subscription);
      return () => ipcRenderer.removeListener('terminal:data', subscription);
    },
    onExit: (callback: (data: any) => void) => {
      const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
      ipcRenderer.on('terminal:exit', subscription);
      return () => ipcRenderer.removeListener('terminal:exit', subscription);
    }
  },

  // Agent operations
  agents: {
    startRun: (args: StartRunArgs) => ipcRenderer.invoke('agents:startRun', args),
    getRun: (args: GetRunArgs) => ipcRenderer.invoke('agents:getRun', args),
    listRuns: () => ipcRenderer.invoke('agents:listRuns'),
    onProgress: (callback: (data: any) => void) => {
      const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
      ipcRenderer.on('agents:progress', subscription);
      return () => ipcRenderer.removeListener('agents:progress', subscription);
    },
    onComplete: (callback: (data: any) => void) => {
      const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
      ipcRenderer.on('agents:complete', subscription);
      return () => ipcRenderer.removeListener('agents:complete', subscription);
    },
    onError: (callback: (data: any) => void) => {
      const subscription = (_event: IpcRendererEvent, data: any) => callback(data);
      ipcRenderer.on('agents:error', subscription);
      return () => ipcRenderer.removeListener('agents:error', subscription);
    }
  },

  // Settings operations
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    set: (settings: Partial<Settings>) => ipcRenderer.invoke('settings:set', settings)
  },

  // Setup operations
  setup: {
    checkState: () => ipcRenderer.invoke('setup:checkState'),
    installDocker: () => ipcRenderer.invoke('setup:installDocker'),
    installEnvironment: () => ipcRenderer.invoke('setup:installEnvironment'),
    completeSetup: (config: {
      workspace: string;
      apiKeys: {
        anthropic?: string;
        openai?: string;
        google?: string;
      };
    }) => ipcRenderer.invoke('setup:completeSetup', config),
    skipWizard: () => ipcRenderer.invoke('setup:skipWizard')
  },

  // Dialog operations
  dialog: {
    showOpenDialog: (options: any) => ipcRenderer.invoke('dialog:showOpenDialog', options)
  },

  // Setup progress listener
  onInstallProgress: (callback: (progress: string) => void) => {
    const subscription = (_event: IpcRendererEvent, progress: string) => callback(progress);
    ipcRenderer.on('setup:installProgress', subscription);
    return () => ipcRenderer.removeListener('setup:installProgress', subscription);
  },

  // Setup wizard trigger listener
  onShowSetupWizard: (callback: () => void) => {
    const subscription = (_event: IpcRendererEvent) => callback();
    ipcRenderer.on('show-setup-wizard', subscription);
    return () => ipcRenderer.removeListener('show-setup-wizard', subscription);
  },

  // Environment operations
  environment: {
    status: () => ipcRenderer.invoke('environment:status'),
    scanPorts: () => ipcRenderer.invoke('environment:scanPorts'),
    restart: () => ipcRenderer.invoke('environment:restart'),
    logs: (options?: { tail?: number }) => ipcRenderer.invoke('environment:logs', options),
    onHealthUpdate: (callback: (status: any) => void) => {
      const subscription = (_event: IpcRendererEvent, status: any) => callback(status);
      ipcRenderer.on('environment:healthUpdate', subscription);
      return () => ipcRenderer.removeListener('environment:healthUpdate', subscription);
    },
    onPortsUpdate: (callback: (ports: any) => void) => {
      const subscription = (_event: IpcRendererEvent, ports: any) => callback(ports);
      ipcRenderer.on('environment:portsUpdate', subscription);
      return () => ipcRenderer.removeListener('environment:portsUpdate', subscription);
    }
  },

  // Project operations
  projects: {
    list: () => ipcRenderer.invoke('projects:list'),
    current: () => ipcRenderer.invoke('projects:current'),
    create: (params: { name: string; type: string; path?: string }) => 
      ipcRenderer.invoke('projects:create', params),
    switch: (projectId: string) => ipcRenderer.invoke('projects:switch', projectId),
    update: (projectId: string, updates: any) => 
      ipcRenderer.invoke('projects:update', projectId, updates),
    delete: (projectId: string) => ipcRenderer.invoke('projects:delete', projectId),
    selectDirectory: () => ipcRenderer.invoke('projects:selectDirectory'),
    onChanged: (callback: (project: any) => void) => {
      const subscription = (_event: IpcRendererEvent, project: any) => callback(project);
      ipcRenderer.on('projects:changed', subscription);
      return () => ipcRenderer.removeListener('projects:changed', subscription);
    },
    onSwitched: (callback: (project: any) => void) => {
      const subscription = (_event: IpcRendererEvent, project: any) => callback(project);
      ipcRenderer.on('projects:switched', subscription);
      return () => ipcRenderer.removeListener('projects:switched', subscription);
    }
  },

  // Project manager operations
  project: {
    checkState: (projectPath: string) => ipcRenderer.invoke('project:checkState', projectPath),
    initialize: (projectPath: string, projectName: string) => 
      ipcRenderer.invoke('project:initialize', projectPath, projectName),
    open: (projectPath: string) => ipcRenderer.invoke('project:open', projectPath),
    close: () => ipcRenderer.invoke('project:close'),
    getCurrent: () => ipcRenderer.invoke('project:getCurrent'),
    getRecent: () => ipcRenderer.invoke('project:getRecent'),
    removeRecent: (projectId: string) => ipcRenderer.invoke('project:removeRecent', projectId),
    selectFolder: () => ipcRenderer.invoke('project:selectFolder'),
    onInitialized: (callback: (config: any) => void) => {
      const subscription = (_event: IpcRendererEvent, config: any) => callback(config);
      ipcRenderer.on('project:initialized', subscription);
      return () => ipcRenderer.removeListener('project:initialized', subscription);
    },
    onOpened: (callback: (config: any) => void) => {
      const subscription = (_event: IpcRendererEvent, config: any) => callback(config);
      ipcRenderer.on('project:opened', subscription);
      return () => ipcRenderer.removeListener('project:opened', subscription);
    },
    onClosed: (callback: (config: any) => void) => {
      const subscription = (_event: IpcRendererEvent, config: any) => callback(config);
      ipcRenderer.on('project:closed', subscription);
      return () => ipcRenderer.removeListener('project:closed', subscription);
    }
  },

  // Tasks operations
  tasks: {
    list: () => ipcRenderer.invoke('tasks:list'),
    create: (data: any) => ipcRenderer.invoke('tasks:create', data),
    update: (id: string, data: any) => ipcRenderer.invoke('tasks:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('tasks:delete', id),
    get: (id: string) => ipcRenderer.invoke('tasks:get', id)
  }
};

// Expose the API to renderer
contextBridge.exposeInMainWorld('api', api);

// Export types for renderer
export type API = typeof api;
