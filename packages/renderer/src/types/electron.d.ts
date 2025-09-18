export interface ElectronAPI {
  files: {
    list: (args: any) => Promise<any>;
    read: (args: any) => Promise<any>;
    watchStart: (args: any) => Promise<any>;
    watchStop: () => Promise<any>;
    onChanged: (callback: (event: any) => void) => () => void;
  };
  
  git: {
    branches: (args: any) => Promise<any>;
    status: (args: any) => Promise<any>;
    diff: (args: any) => Promise<any>;
  };
  
  terminal: {
    create: (args: any) => Promise<any>;
    write: (args: any) => Promise<any>;
    resize: (args: any) => Promise<any>;
    kill: (args: any) => Promise<any>;
    onData: (callback: (data: any) => void) => () => void;
    onExit: (callback: (data: any) => void) => () => void;
  };
  
  agents: {
    startRun: (args: any) => Promise<any>;
    getRun: (args: any) => Promise<any>;
    listRuns: () => Promise<any>;
    onProgress: (callback: (data: any) => void) => () => void;
    onComplete: (callback: (data: any) => void) => () => void;
    onError: (callback: (data: any) => void) => () => void;
  };
  
  settings: {
    get: () => Promise<any>;
    set: (settings: any) => Promise<any>;
  };
  
  setup: {
    checkState: () => Promise<{
      dockerInstalled: boolean;
      dockerRunning: boolean;
      environmentInstalled: boolean;
      apiKeysConfigured: boolean;
      workspaceSelected: boolean;
    }>;
    installDocker: () => Promise<void>;
    installEnvironment: () => Promise<{ success: boolean; error?: string }>;
    completeSetup: (config: {
      workspace: string;
      apiKeys: {
        anthropic?: string;
        openai?: string;
        google?: string;
      };
    }) => Promise<{ success: boolean }>;
    skipWizard: () => Promise<{ success: boolean }>;
  };
  
  dialog: {
    showOpenDialog: (options: {
      properties: string[];
      title?: string;
    }) => Promise<{
      canceled: boolean;
      filePaths: string[];
    }>;
  };

  tasks: {
    list: () => Promise<any[]>;
    create: (data: any) => Promise<any>;
    update: (id: string, data: any) => Promise<any>;
    delete: (id: string) => Promise<any>;
    get: (id: string) => Promise<any>;
  };
  
  onInstallProgress: (callback: (progress: string) => void) => () => void;
  onShowSetupWizard: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
    api: ElectronAPI; // Alias for backward compatibility
  }
}