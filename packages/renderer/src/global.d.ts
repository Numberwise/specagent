declare global {
  interface Window {
    api: {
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
      onInstallProgress: (callback: (progress: string) => void) => () => void;
      onShowSetupWizard: (callback: () => void) => () => void;
      environment: {
        status: () => Promise<{
          healthy: boolean;
          services: {
            docker: boolean;
            container: boolean;
            agentApi: boolean;
            ollama: boolean;
          };
          version?: string;
          error?: string;
        }>;
        scanPorts: () => Promise<Array<{
          port: number;
          name: string;
          url: string;
          status?: 'running' | 'starting' | 'error';
        }>>;
        restart: () => Promise<{ success: boolean; error?: string }>;
        logs: (options?: { tail?: number }) => Promise<{ success: boolean; logs?: string; error?: string }>;
        onHealthUpdate: (callback: (status: any) => void) => () => void;
        onPortsUpdate: (callback: (ports: any) => void) => () => void;
      };
      projects: {
        list: () => Promise<Array<{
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
        }>>;
        current: () => Promise<any>;
        create: (params: {
          name: string;
          type: 'webapp' | 'api' | 'fullstack' | 'mobile' | 'desktop' | 'library' | 'default';
          path?: string;
        }) => Promise<any>;
        switch: (projectId: string) => Promise<any>;
        update: (projectId: string, updates: any) => Promise<any>;
        delete: (projectId: string) => Promise<boolean>;
        selectDirectory: () => Promise<string | null>;
        onChanged: (callback: (project: any) => void) => () => void;
        onSwitched: (callback: (project: any) => void) => () => void;
      };
    };
    electron?: any;
  }
}

export {};
