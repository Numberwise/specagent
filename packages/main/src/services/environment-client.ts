import { EventEmitter } from 'events';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = promisify(exec);

export interface EnvironmentStatus {
  healthy: boolean;
  services: {
    docker: boolean;
    container: boolean;
    agentApi: boolean;
    ollama: boolean;
  };
  version?: string;
  error?: string;
}

export interface RunningService {
  port: number;
  name: string;
  url: string;
  status: 'running' | 'starting' | 'error';
}

export interface SetupState {
  dockerInstalled: boolean;
  dockerRunning: boolean;
  environmentInstalled: boolean;
  apiKeysConfigured: boolean;
  workspaceSelected: boolean;
}

export class EnvironmentClient extends EventEmitter {
  private static instance: EnvironmentClient;
  private baseUrl = 'http://localhost:3100';
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private lastStatus: EnvironmentStatus | null = null;

  private constructor() {
    super();
  }

  static getInstance(): EnvironmentClient {
    if (!EnvironmentClient.instance) {
      EnvironmentClient.instance = new EnvironmentClient();
    }
    return EnvironmentClient.instance;
  }

  async initialize(): Promise<void> {
    // Start periodic health checks
    this.startHealthMonitoring();
  }

  async checkSetupState(): Promise<SetupState> {
    const state: SetupState = {
      dockerInstalled: false,
      dockerRunning: false,
      environmentInstalled: false,
      apiKeysConfigured: false,
      workspaceSelected: false
    };

    // Check Docker installation
    try {
      await execAsync('docker --version');
      state.dockerInstalled = true;
    } catch {
      return state; // If Docker not installed, return early
    }

    // Check Docker running
    try {
      await execAsync('docker info');
      state.dockerRunning = true;
    } catch {
      return state; // If Docker not running, return early
    }

    // Check if container exists and is running
    try {
      const { stdout } = await execAsync('docker ps -a --format "{{.Names}}"');
      if (stdout.includes('specagent-runtime')) {
        state.environmentInstalled = true;
      }
    } catch {
      // Container check failed
    }

    // Check API keys
    const configPath = path.join(process.env.HOME || '', '.specagent', 'config', 'api-keys.json');
    try {
      const config = await fs.readFile(configPath, 'utf-8');
      const keys = JSON.parse(config);
      state.apiKeysConfigured = !!(keys.anthropic || keys.openai || keys.google);
    } catch {
      // No config file yet
    }

    // Check workspace
    const workspacePath = path.join(process.env.HOME || '', '.specagent', 'config', 'workspace.json');
    try {
      await fs.access(workspacePath);
      state.workspaceSelected = true;
    } catch {
      // No workspace config yet
    }

    return state;
  }

  async checkHealth(): Promise<EnvironmentStatus> {
    const status: EnvironmentStatus = {
      healthy: false,
      services: {
        docker: false,
        container: false,
        agentApi: false,
        ollama: false
      }
    };

    try {
      // Check Docker
      const { stdout: dockerVersion } = await execAsync('docker --version');
      status.services.docker = true;
      status.version = dockerVersion.match(/Docker version ([0-9.]+)/)?.[1];

      // Check container
      const { stdout: containerStatus } = await execAsync(
        'docker inspect -f "{{.State.Status}}" specagent-runtime 2>/dev/null || echo "not-found"'
      );
      status.services.container = containerStatus.trim() === 'running';

      // Check Agent API
      try {
        const response = await fetch(`${this.baseUrl}/health`);
        status.services.agentApi = response.ok;
      } catch {
        status.services.agentApi = false;
      }

      // Check Ollama (optional)
      try {
        const response = await fetch('http://localhost:11434/api/tags');
        status.services.ollama = response.ok;
      } catch {
        status.services.ollama = false;
      }

      // Overall health
      status.healthy = status.services.docker && 
                      status.services.container && 
                      status.services.agentApi;

    } catch (error) {
      status.error = error instanceof Error ? error.message : 'Unknown error';
    }

    this.lastStatus = status;
    this.emit('health:update', status);
    return status;
  }

  async scanPorts(): Promise<RunningService[]> {
    const services: RunningService[] = [];
    const portRanges = [
      { start: 3000, end: 3099, name: 'Dev Server' },
      { start: 4000, end: 4099, name: 'API Server' },
      { start: 5000, end: 5099, name: 'Frontend' },
      { start: 8000, end: 8099, name: 'Backend' },
      { start: 9000, end: 9099, name: 'Service' }
    ];

    // Known service ports
    const knownPorts: { [key: number]: string } = {
      3100: 'Agent API',
      11434: 'Ollama',
      5173: 'Vite Dev Server',
      3000: 'Next.js',
      8080: 'Web Server'
    };

    for (const range of portRanges) {
      for (let port = range.start; port <= range.end; port++) {
        try {
          const response = await fetch(`http://localhost:${port}`, {
            method: 'HEAD',
            signal: AbortSignal.timeout(100) // 100ms timeout
          });
          
          if (response.ok || response.status < 500) {
            services.push({
              port,
              name: knownPorts[port] || `${range.name} (${port})`,
              url: `http://localhost:${port}`,
              status: 'running'
            });
          }
        } catch {
          // Port not responding or timeout, skip
        }
      }
    }

    this.emit('ports:update', services);
    return services;
  }

  private startHealthMonitoring(): void {
    // Initial check
    this.checkHealth();

    // Periodic checks every 30 seconds
    this.healthCheckInterval = setInterval(() => {
      this.checkHealth();
    }, 30000);
  }

  stopHealthMonitoring(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
  }

  async installEnvironment(options: {
    workspace?: string;
    onProgress?: (message: string) => void;
  }): Promise<void> {
    const { workspace, onProgress } = options;
    const progress = onProgress || (() => {});

    try {
      progress('Checking Docker installation...');
      
      // Use the install script from the Docker repository
      const installScript = path.join(__dirname, '..', '..', '..', '..', 'scripts', 'install-docker-env.sh');
      
      const env = {
        ...process.env,
        SPECAGENT_WORKSPACE: workspace || path.join(process.env.HOME || '', 'Projects')
      };

      const { stdout, stderr } = await execAsync(`bash "${installScript}"`, { env });
      
      // Parse output for progress
      const lines = stdout.split('\n');
      for (const line of lines) {
        if (line.includes('✓') || line.includes('✗')) {
          progress(line);
        }
      }

      if (stderr) {
        throw new Error(stderr);
      }

      progress('Environment installed successfully!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Installation failed';
      progress(`Error: ${message}`);
      throw error;
    }
  }

  async saveApiKeys(keys: {
    anthropic?: string;
    openai?: string;
    google?: string;
  }): Promise<void> {
    const configDir = path.join(process.env.HOME || '', '.specagent', 'config');
    await fs.mkdir(configDir, { recursive: true });
    
    const configPath = path.join(configDir, 'api-keys.json');
    await fs.writeFile(configPath, JSON.stringify(keys, null, 2));
    
    // Restart container to pick up new keys
    await this.restartEnvironment();
  }

  async saveWorkspace(workspacePath: string): Promise<void> {
    const configDir = path.join(process.env.HOME || '', '.specagent', 'config');
    await fs.mkdir(configDir, { recursive: true });
    
    const configPath = path.join(configDir, 'workspace.json');
    await fs.writeFile(configPath, JSON.stringify({ path: workspacePath }, null, 2));
  }

  async restartEnvironment(): Promise<void> {
    try {
      await execAsync('docker restart specagent-runtime');
      this.emit('environment:restarting');
      
      // Wait for it to be healthy again
      let attempts = 0;
      const maxAttempts = 30;
      
      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const status = await this.checkHealth();
        if (status.healthy) {
          this.emit('environment:ready');
          return;
        }
        attempts++;
      }
      
      throw new Error('Environment failed to restart');
    } catch (error) {
      this.emit('environment:error', error);
      throw error;
    }
  }

  async getRunningServices(): Promise<RunningService[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/services`);
      if (!response.ok) {
        return [];
      }
      return response.json();
    } catch {
      return [];
    }
  }

  async createAgentSession(projectId: string, agentType: string, config?: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/api/projects/${projectId}/agents/${agentType}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ config })
    });

    if (!response.ok) {
      throw new Error(`Failed to create agent session: ${response.statusText}`);
    }

    return response.json();
  }

  async executeAgent(sessionId: string, prompt: string, context?: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/api/sessions/${sessionId}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, context })
    });

    if (!response.ok) {
      throw new Error(`Failed to execute agent: ${response.statusText}`);
    }

    return response.json();
  }

  async openInBrowser(port: number): Promise<void> {
    const url = `http://localhost:${port}`;
    const platform = process.platform;
    
    let command: string;
    if (platform === 'darwin') {
      command = `open "${url}"`;
    } else if (platform === 'win32') {
      command = `start "${url}"`;
    } else {
      command = `xdg-open "${url}"`;
    }
    
    await execAsync(command);
  }

  async openTerminal(): Promise<void> {
    const platform = process.platform;
    
    let command: string;
    if (platform === 'darwin') {
      // Open Terminal app and execute docker exec
      command = `osascript -e 'tell app "Terminal" to do script "docker exec -it specagent-runtime /bin/bash"'`;
    } else if (platform === 'win32') {
      // Open Command Prompt with docker exec
      command = `start cmd /k docker exec -it specagent-runtime /bin/bash`;
    } else {
      // Linux - try common terminal emulators
      command = `gnome-terminal -- docker exec -it specagent-runtime /bin/bash || xterm -e docker exec -it specagent-runtime /bin/bash`;
    }
    
    await execAsync(command);
  }

  async getContainerLogs(lines: number = 100): Promise<string> {
    try {
      const { stdout } = await execAsync(`docker logs --tail ${lines} specagent-runtime`);
      return stdout;
    } catch (error) {
      return `Failed to get logs: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  getLastStatus(): EnvironmentStatus | null {
    return this.lastStatus;
  }

  cleanup(): void {
    this.stopHealthMonitoring();
    this.removeAllListeners();
  }
}

export const environmentClient = EnvironmentClient.getInstance();