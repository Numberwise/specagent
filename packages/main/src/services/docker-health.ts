import { dockerService } from './docker.js';
import { EventEmitter } from 'events';

export interface HealthCheckResult {
  healthy: boolean;
  checks: {
    docker: { status: boolean; message: string };
    container: { status: boolean; message: string };
    agentApi: { status: boolean; message: string };
    ollama: { status: boolean; message: string };
  };
  timestamp: Date;
}

export class DockerHealthService extends EventEmitter {
  private static instance: DockerHealthService;
  private checkInterval: NodeJS.Timeout | null = null;
  private isChecking = false;

  private constructor() {
    super();
  }

  static getInstance(): DockerHealthService {
    if (!DockerHealthService.instance) {
      DockerHealthService.instance = new DockerHealthService();
    }
    return DockerHealthService.instance;
  }

  async performHealthCheck(projectId?: string): Promise<HealthCheckResult> {
    if (this.isChecking) {
      return this.getLastHealthCheckResult();
    }

    this.isChecking = true;
    const result: HealthCheckResult = {
      healthy: true,
      checks: {
        docker: { status: false, message: 'Checking Docker...' },
        container: { status: false, message: 'Checking container...' },
        agentApi: { status: false, message: 'Checking Agent API...' },
        ollama: { status: false, message: 'Checking Ollama...' }
      },
      timestamp: new Date()
    };

    try {
      // Check Docker status
      const dockerStatus = await dockerService.checkStatus();
      result.checks.docker = {
        status: dockerStatus.installed && dockerStatus.running,
        message: dockerStatus.running 
          ? `Docker ${dockerStatus.version} is running`
          : dockerStatus.error || 'Docker is not running'
      };

      if (!result.checks.docker.status) {
        result.healthy = false;
        this.isChecking = false;
        return result;
      }

      // Check container status
      const containerInfo = await dockerService.getContainerInfo(projectId);
      result.checks.container = {
        status: containerInfo !== null && containerInfo.status.includes('Up'),
        message: containerInfo 
          ? `Container is ${containerInfo.status}`
          : 'Container is not running'
      };

      if (!result.checks.container.status) {
        result.healthy = false;
        this.isChecking = false;
        return result;
      }

      // Check Agent API
      result.checks.agentApi = await this.checkAgentApi();

      // Check Ollama
      result.checks.ollama = await this.checkOllama();

      // Overall health
      result.healthy = Object.values(result.checks).every(check => check.status);

    } catch (error) {
      result.healthy = false;
      result.checks.docker = {
        status: false,
        message: `Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    } finally {
      this.isChecking = false;
      this.emit('health:checked', result);
    }

    return result;
  }

  private async checkAgentApi(): Promise<{ status: boolean; message: string }> {
    try {
      const response = await fetch('http://localhost:3100/health', {
        signal: AbortSignal.timeout(5000)
      });

      if (response.ok) {
        return { status: true, message: 'Agent API is healthy' };
      } else {
        return { status: false, message: `Agent API returned ${response.status}` };
      }
    } catch (error) {
      return { 
        status: false, 
        message: 'Agent API is not responding' 
      };
    }
  }

  private async checkOllama(): Promise<{ status: boolean; message: string }> {
    try {
      const response = await fetch('http://localhost:11434/api/tags', {
        signal: AbortSignal.timeout(5000)
      });

      if (response.ok) {
        const data = await response.json();
        const modelCount = data.models?.length || 0;
        return { 
          status: true, 
          message: `Ollama is running with ${modelCount} models` 
        };
      } else {
        return { status: false, message: `Ollama returned ${response.status}` };
      }
    } catch (error) {
      return { 
        status: false, 
        message: 'Ollama is not responding' 
      };
    }
  }

  startPeriodicHealthCheck(intervalMs: number = 30000): void {
    this.stopPeriodicHealthCheck();
    
    // Perform initial check
    this.performHealthCheck();
    
    // Set up periodic checks
    this.checkInterval = setInterval(() => {
      this.performHealthCheck();
    }, intervalMs);
  }

  stopPeriodicHealthCheck(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private getLastHealthCheckResult(): HealthCheckResult {
    return {
      healthy: false,
      checks: {
        docker: { status: false, message: 'Health check in progress...' },
        container: { status: false, message: 'Health check in progress...' },
        agentApi: { status: false, message: 'Health check in progress...' },
        ollama: { status: false, message: 'Health check in progress...' }
      },
      timestamp: new Date()
    };
  }

  async waitForHealthy(maxAttempts: number = 30, delayMs: number = 2000): Promise<boolean> {
    for (let i = 0; i < maxAttempts; i++) {
      const result = await this.performHealthCheck();
      if (result.healthy) {
        return true;
      }
      
      if (i < maxAttempts - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
    
    return false;
  }

  cleanup(): void {
    this.stopPeriodicHealthCheck();
    this.removeAllListeners();
  }
}

export const dockerHealthService = DockerHealthService.getInstance();