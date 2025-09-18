// Mock API for development without Electron
export const mockApi = {
  files: {
    list: async () => {
      return [
        { name: 'src', type: 'directory', path: '/project/src' },
        { name: 'package.json', type: 'file', path: '/project/package.json' },
        { name: 'README.md', type: 'file', path: '/project/README.md' },
      ];
    },
    read: async ({ path }: { path: string }) => {
      return `// Mock content for ${path}\nconsole.log('Hello from SpecAgent!');`;
    },
    watchStart: async () => {},
    watchStop: async () => {},
    onChanged: () => () => {},
  },
  
  git: {
    branches: async () => ['main', 'feature/ui-improvements', 'fix/bug-123'],
    status: async () => ({ modified: 2, untracked: 1, staged: 0 }),
    diff: async () => 'Mock diff content',
  },
  
  terminal: {
    create: async () => {},
    write: async () => {},
    resize: async () => {},
    kill: async () => {},
    onData: () => () => {},
    onExit: () => () => {},
  },
  
  agents: {
    startRun: async () => ({ id: 'mock-run-123' }),
    getRun: async () => ({ id: 'mock-run-123', status: 'running' }),
    listRuns: async () => [],
    onProgress: () => () => {},
    onComplete: () => () => {},
    onError: () => () => {},
  },
  
  settings: {
    get: async () => ({ theme: 'light' }),
    set: async () => {},
  },
};

// Install mock API if not in Electron
if (typeof window !== 'undefined' && !window.api) {
  (window as any).api = mockApi;
}