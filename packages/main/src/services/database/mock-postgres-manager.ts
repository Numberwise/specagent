import { EventEmitter } from 'node:events';
import path from 'node:path';
import fs from 'node:fs/promises';

interface PostgresConfig {
  projectPath: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

interface PostgresInstance {
  config: PostgresConfig;
  isRunning: boolean;
}

/**
 * Mock PostgreSQL manager for development without PostgreSQL installed
 */
export class MockPostgresManager extends EventEmitter {
  private instances: Map<string, PostgresInstance> = new Map();
  
  constructor() {
    super();
    console.log('[MOCK POSTGRES] Using mock PostgreSQL manager for development');
  }
  
  /**
   * Initialize PostgreSQL for a project
   */
  async initializeProject(projectPath: string): Promise<PostgresConfig> {
    const dataDir = path.join(projectPath, '.superspec', 'postgres', 'data');
    const config: PostgresConfig = {
      projectPath,
      port: await this.findAvailablePort(),
      database: 'specagent',
      user: 'specagent',
      password: this.generatePassword()
    };
    
    // Check if already initialized
    const configPath = path.join(projectPath, '.superspec', 'postgres', 'config.json');
    try {
      const existingConfig = await fs.readFile(configPath, 'utf-8');
      return JSON.parse(existingConfig);
    } catch {
      // Not initialized, continue
    }
    
    // Create directories
    await fs.mkdir(dataDir, { recursive: true });
    
    // Save config
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
    
    console.log(`[MOCK POSTGRES] Initialized project at ${projectPath}`);
    
    return config;
  }
  
  /**
   * Start PostgreSQL for a project
   */
  async startProject(projectPath: string): Promise<void> {
    const configPath = path.join(projectPath, '.superspec', 'postgres', 'config.json');
    const configData = await fs.readFile(configPath, 'utf-8');
    const config = JSON.parse(configData) as PostgresConfig;
    
    if (this.instances.has(projectPath)) {
      const instance = this.instances.get(projectPath)!;
      if (instance.isRunning) {
        return; // Already running
      }
    }
    
    this.instances.set(projectPath, {
      config,
      isRunning: true
    });
    
    console.log(`[MOCK POSTGRES] Started mock instance for ${projectPath} on port ${config.port}`);
    
    // Simulate startup delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    this.emit('postgres:started', projectPath);
  }
  
  /**
   * Stop PostgreSQL for a project
   */
  async stopProject(projectPath: string): Promise<void> {
    const instance = this.instances.get(projectPath);
    if (!instance || !instance.isRunning) {
      return;
    }
    
    instance.isRunning = false;
    this.instances.delete(projectPath);
    
    console.log(`[MOCK POSTGRES] Stopped mock instance for ${projectPath}`);
    
    this.emit('postgres:stopped', projectPath);
  }
  
  /**
   * Get connection string for a project
   */
  getConnectionString(projectPath: string): string | null {
    const instance = this.instances.get(projectPath);
    if (!instance) {
      return null;
    }
    
    const { config } = instance;
    // Return a mock connection string that won't actually work but has the right format
    return `postgresql://${config.user}:${config.password}@localhost:${config.port}/${config.database}?mock=true`;
  }
  
  /**
   * Find an available port
   */
  private async findAvailablePort(): Promise<number> {
    // In mock mode, just return a random port
    return 5432 + Math.floor(Math.random() * 100);
  }
  
  /**
   * Generate a secure password
   */
  private generatePassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 32; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
  
  /**
   * Cleanup all instances
   */
  async cleanup(): Promise<void> {
    const stopPromises = Array.from(this.instances.keys()).map(projectPath => 
      this.stopProject(projectPath)
    );
    await Promise.all(stopPromises);
  }
}