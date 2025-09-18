import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import { EventEmitter } from 'events';
import path from 'path';
import fs from 'fs/promises';

const execAsync = promisify(exec);

export interface DockerStatus {
  installed: boolean;
  running: boolean;
  version?: string;
  error?: string;
}

export interface ContainerInfo {
  id: string;
  name: string;
  status: string;
  image: string;
  ports: Record<string, string>;
  created: Date;
}

export interface BuildProgress {
  step: string;
  progress: number;
  message: string;
}

export class DockerService extends EventEmitter {
  private static instance: DockerService;
  private dockerComposeFile: string;
  private isInitialized = false;

  private constructor() {
    super();
    this.dockerComposeFile = path.join(process.cwd(), 'docker', 'docker-compose.yml');
  }

  static getInstance(): DockerService {
    if (!DockerService.instance) {
      DockerService.instance = new DockerService();
    }
    return DockerService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    const status = await this.checkStatus();
    if (!status.installed) {
      throw new Error('Docker is not installed. Please install Docker Desktop.');
    }
    if (!status.running) {
      throw new Error('Docker is not running. Please start Docker Desktop.');
    }
    
    this.isInitialized = true;
  }

  async checkStatus(): Promise<DockerStatus> {
    try {
      const { stdout: versionOutput } = await execAsync('docker --version');
      const version = versionOutput.trim().match(/Docker version ([0-9.]+)/)?.[1];

      try {
        await execAsync('docker ps');
        return { installed: true, running: true, version };
      } catch {
        return { installed: true, running: false, version };
      }
    } catch (error) {
      return { 
        installed: false, 
        running: false, 
        error: 'Docker not found. Please install Docker Desktop.' 
      };
    }
  }

  async buildBaseContainer(): Promise<void> {
    return new Promise((resolve, reject) => {
      const buildProcess = spawn('docker-compose', [
        '-f', this.dockerComposeFile,
        'build', '--progress=plain'
      ], {
        cwd: path.dirname(this.dockerComposeFile),
        shell: true
      });

      let stepCount = 0;
      const totalSteps = 20; // Approximate number of build steps

      buildProcess.stdout.on('data', (data) => {
        const output = data.toString();
        this.emit('build:output', output);

        // Parse build progress
        if (output.includes('Step')) {
          stepCount++;
          const progress = Math.min((stepCount / totalSteps) * 100, 95);
          this.emit('build:progress', {
            step: output.trim(),
            progress,
            message: 'Building base container...'
          } as BuildProgress);
        }
      });

      buildProcess.stderr.on('data', (data) => {
        this.emit('build:error', data.toString());
      });

      buildProcess.on('close', (code) => {
        if (code === 0) {
          this.emit('build:progress', {
            step: 'Complete',
            progress: 100,
            message: 'Base container built successfully!'
          } as BuildProgress);
          resolve();
        } else {
          reject(new Error(`Build process exited with code ${code}`));
        }
      });

      buildProcess.on('error', (error) => {
        reject(error);
      });
    });
  }

  async startContainer(projectId?: string): Promise<void> {
    const serviceName = projectId ? `specagent-project-${projectId}` : 'specagent-base';
    
    try {
      const { stdout } = await execAsync(
        `docker-compose -f ${this.dockerComposeFile} up -d ${serviceName}`
      );
      this.emit('container:started', { serviceName, output: stdout });
    } catch (error) {
      this.emit('container:error', { serviceName, error });
      throw error;
    }
  }

  async stopContainer(projectId?: string): Promise<void> {
    const serviceName = projectId ? `specagent-project-${projectId}` : 'specagent-base';
    
    try {
      const { stdout } = await execAsync(
        `docker-compose -f ${this.dockerComposeFile} stop ${serviceName}`
      );
      this.emit('container:stopped', { serviceName, output: stdout });
    } catch (error) {
      this.emit('container:error', { serviceName, error });
      throw error;
    }
  }

  async restartContainer(projectId?: string): Promise<void> {
    await this.stopContainer(projectId);
    await this.startContainer(projectId);
  }

  async getContainerInfo(projectId?: string): Promise<ContainerInfo | null> {
    const containerName = projectId ? `specagent-project-${projectId}` : 'specagent-base';
    
    try {
      const { stdout } = await execAsync(
        `docker ps --format "json" --filter "name=${containerName}"`
      );
      
      if (!stdout.trim()) return null;
      
      const containerData = JSON.parse(stdout.trim());
      return {
        id: containerData.ID,
        name: containerData.Names,
        status: containerData.Status,
        image: containerData.Image,
        ports: this.parsePorts(containerData.Ports),
        created: new Date(containerData.CreatedAt)
      };
    } catch (error) {
      this.emit('container:error', { containerName, error });
      return null;
    }
  }

  async listContainers(): Promise<ContainerInfo[]> {
    try {
      const { stdout } = await execAsync(
        'docker ps --format "json" --filter "label=com.specagent.managed=true"'
      );
      
      if (!stdout.trim()) return [];
      
      return stdout.trim().split('\n').map(line => {
        const data = JSON.parse(line);
        return {
          id: data.ID,
          name: data.Names,
          status: data.Status,
          image: data.Image,
          ports: this.parsePorts(data.Ports),
          created: new Date(data.CreatedAt)
        };
      });
    } catch (error) {
      this.emit('container:error', { error });
      return [];
    }
  }

  streamLogs(projectId?: string): void {
    const containerName = projectId ? `specagent-project-${projectId}` : 'specagent-base';
    
    const logsProcess = spawn('docker', [
      'logs', '-f', '--tail', '100', containerName
    ]);

    logsProcess.stdout.on('data', (data) => {
      this.emit('logs:output', {
        container: containerName,
        stream: 'stdout',
        data: data.toString()
      });
    });

    logsProcess.stderr.on('data', (data) => {
      this.emit('logs:output', {
        container: containerName,
        stream: 'stderr',
        data: data.toString()
      });
    });

    logsProcess.on('error', (error) => {
      this.emit('logs:error', { container: containerName, error });
    });

    // Return a function to stop streaming
    return () => {
      logsProcess.kill();
    };
  }

  async executeCommand(command: string, projectId?: string): Promise<string> {
    const containerName = projectId ? `specagent-project-${projectId}` : 'specagent-base';
    
    try {
      const { stdout, stderr } = await execAsync(
        `docker exec ${containerName} ${command}`
      );
      
      if (stderr) {
        this.emit('exec:warning', { container: containerName, warning: stderr });
      }
      
      return stdout;
    } catch (error) {
      this.emit('exec:error', { container: containerName, error });
      throw error;
    }
  }

  async getResourceUsage(projectId?: string): Promise<any> {
    const containerName = projectId ? `specagent-project-${projectId}` : 'specagent-base';
    
    try {
      const { stdout } = await execAsync(
        `docker stats --no-stream --format "json" ${containerName}`
      );
      
      return JSON.parse(stdout);
    } catch (error) {
      this.emit('stats:error', { container: containerName, error });
      return null;
    }
  }

  async createProjectContainer(projectId: string, projectPath: string): Promise<void> {
    // Create a docker-compose override for the specific project
    const overrideContent = `
version: '3.8'

services:
  specagent-project-${projectId}:
    extends:
      file: docker-compose.yml
      service: specagent-base
    container_name: specagent-project-${projectId}
    hostname: specagent-${projectId}
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ${projectPath}:/workspace/projects/${projectId}
      - specagent-shared:/workspace/shared
    labels:
      - "com.specagent.managed=true"
      - "com.specagent.project.id=${projectId}"
      - "com.specagent.project.type=isolated"
`;

    const overridePath = path.join(
      path.dirname(this.dockerComposeFile),
      `docker-compose.project-${projectId}.yml`
    );

    await fs.writeFile(overridePath, overrideContent);
    
    // Start the project-specific container
    await this.startContainer(projectId);
  }

  private parsePorts(portsString: string): Record<string, string> {
    const ports: Record<string, string> = {};
    if (!portsString) return ports;

    // Parse Docker port format: "0.0.0.0:3000->3000/tcp"
    const portRegex = /(\d+\.\d+\.\d+\.\d+):(\d+)->(\d+)\/(\w+)/g;
    let match;

    while ((match = portRegex.exec(portsString)) !== null) {
      const [, host, hostPort, containerPort, protocol] = match;
      ports[`${containerPort}/${protocol}`] = `${host}:${hostPort}`;
    }

    return ports;
  }

  async cleanup(): Promise<void> {
    // Stop all managed containers
    const containers = await this.listContainers();
    for (const container of containers) {
      await this.stopContainer(container.name);
    }
    
    this.removeAllListeners();
  }
}

export const dockerService = DockerService.getInstance();