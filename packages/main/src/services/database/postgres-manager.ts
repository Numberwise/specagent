import { app } from 'electron';
import path from 'node:path';
import fs from 'node:fs/promises';
import { spawn, ChildProcess } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

interface PostgresConfig {
  projectPath: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

interface PostgresInstance {
  config: PostgresConfig;
  process: ChildProcess | null;
  isRunning: boolean;
}

/**
 * Manages embedded PostgreSQL instances for projects
 */
export class PostgresManager extends EventEmitter {
  private instances: Map<string, PostgresInstance> = new Map();
  private postgresBasePath: string;
  
  constructor() {
    super();
    // PostgreSQL will be bundled with the app
    this.postgresBasePath = app.isPackaged
      ? path.join(process.resourcesPath, 'postgres')
      : path.join(__dirname, '../../../resources/postgres');
  }
  
  /**
   * Check if we can use system PostgreSQL in development
   */
  private async canUseSystemPostgres(): Promise<boolean> {
    if (app.isPackaged) return false;
    
    try {
      await execAsync('which postgres');
      await execAsync('which initdb');
      await execAsync('which pg_isready');
      await execAsync('which psql');
      return true;
    } catch {
      return false;
    }
  }
  
  /**
   * Get PostgreSQL binary path
   */
  private async getPostgresBinary(binary: string): Promise<string> {
    const useSystem = await this.canUseSystemPostgres();
    
    if (useSystem) {
      const { stdout } = await execAsync(`which ${binary}`);
      return stdout.trim();
    }
    
    return path.join(this.postgresBasePath, 'bin', binary);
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
    
    // Initialize new database cluster
    await this.initdb(dataDir, config);
    
    // Save config
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
    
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
    
    const dataDir = path.join(projectPath, '.superspec', 'postgres', 'data');
    const logFile = path.join(projectPath, '.superspec', 'postgres', 'postgres.log');
    
    // Start PostgreSQL
    const postgresBinary = await this.getPostgresBinary('postgres');
    const postgres = spawn(
      postgresBinary,
      [
        '-D', dataDir,
        '-p', config.port.toString(),
        '-k', path.join(projectPath, '.superspec', 'postgres'),
        '--listen_addresses=localhost'
      ],
      {
        env: {
          ...process.env,
          PGDATA: dataDir
        }
      }
    );
    
    // Log output
    const logStream = await fs.open(logFile, 'a');
    postgres.stdout?.pipe(logStream.createWriteStream());
    postgres.stderr?.pipe(logStream.createWriteStream());
    
    postgres.on('exit', (code) => {
      console.log(`PostgreSQL exited with code ${code}`);
      const instance = this.instances.get(projectPath);
      if (instance) {
        instance.isRunning = false;
        instance.process = null;
      }
      this.emit('postgres:stopped', projectPath);
    });
    
    this.instances.set(projectPath, {
      config,
      process: postgres,
      isRunning: true
    });
    
    // Wait for PostgreSQL to be ready
    await this.waitForReady(config);
    
    // Create database and enable pgvector
    await this.setupDatabase(config);
    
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
    
    // Graceful shutdown
    instance.process?.kill('SIGTERM');
    
    // Wait for process to exit
    await new Promise<void>((resolve) => {
      const checkInterval = setInterval(() => {
        if (!instance.isRunning) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      
      // Force kill after 5 seconds
      setTimeout(() => {
        if (instance.isRunning) {
          instance.process?.kill('SIGKILL');
        }
      }, 5000);
    });
    
    this.instances.delete(projectPath);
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
    return `postgresql://${config.user}:${config.password}@localhost:${config.port}/${config.database}`;
  }
  
  /**
   * Initialize database cluster
   */
  private async initdb(dataDir: string, config: PostgresConfig): Promise<void> {
    await fs.mkdir(dataDir, { recursive: true });
    
    const initdbBinary = await this.getPostgresBinary('initdb');
    const initdb = spawn(
      initdbBinary,
      [
        '-D', dataDir,
        '-U', config.user,
        '--auth-local=trust',
        '--auth-host=md5',
        '--encoding=UTF8',
        '--locale=en_US.UTF-8'
      ]
    );
    
    await new Promise<void>((resolve, reject) => {
      initdb.on('exit', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`initdb failed with code ${code}`));
        }
      });
    });
    
    // Update postgresql.conf
    const configFile = path.join(dataDir, 'postgresql.conf');
    let configContent = await fs.readFile(configFile, 'utf-8');
    configContent += `
# SpecAgent Configuration
shared_preload_libraries = 'vector'
max_connections = 20
shared_buffers = 128MB
`;
    await fs.writeFile(configFile, configContent);
    
    // Update pg_hba.conf for password authentication
    const hbaFile = path.join(dataDir, 'pg_hba.conf');
    const hbaContent = `
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     trust
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
`;
    await fs.writeFile(hbaFile, hbaContent);
  }
  
  /**
   * Wait for PostgreSQL to be ready
   */
  private async waitForReady(config: PostgresConfig): Promise<void> {
    const maxAttempts = 30;
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      try {
        const pgIsReadyBinary = await this.getPostgresBinary('pg_isready');
        await execAsync(
          `"${pgIsReadyBinary}" -h localhost -p ${config.port}`
        );
        return;
      } catch {
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    throw new Error('PostgreSQL failed to start');
  }
  
  /**
   * Setup database and extensions
   */
  private async setupDatabase(config: PostgresConfig): Promise<void> {
    const psql = await this.getPostgresBinary('psql');
    
    // Create database
    await execAsync(
      `"${psql}" -h localhost -p ${config.port} -U ${config.user} -d postgres -c "CREATE DATABASE ${config.database}"`
    ).catch(() => {
      // Database might already exist
    });
    
    // Create pgvector extension
    await execAsync(
      `"${psql}" -h localhost -p ${config.port} -U ${config.user} -d ${config.database} -c "CREATE EXTENSION IF NOT EXISTS vector"`
    );
    
    // Set password
    await execAsync(
      `"${psql}" -h localhost -p ${config.port} -U ${config.user} -d postgres -c "ALTER USER ${config.user} PASSWORD '${config.password}'"`
    );
  }
  
  /**
   * Find an available port
   */
  private async findAvailablePort(): Promise<number> {
    const basePort = 5432;
    const maxPort = 5532;
    
    for (let port = basePort; port <= maxPort; port++) {
      const isUsed = await this.isPortInUse(port);
      if (!isUsed) {
        return port;
      }
    }
    
    throw new Error('No available ports found');
  }
  
  /**
   * Check if a port is in use
   */
  private async isPortInUse(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const net = require('net');
      const server = net.createServer();
      
      server.once('error', () => {
        resolve(true);
      });
      
      server.once('listening', () => {
        server.close();
        resolve(false);
      });
      
      server.listen(port);
    });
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