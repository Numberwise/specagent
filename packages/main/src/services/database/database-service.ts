import { PrismaClient } from '@prisma/client';
import { PostgresManager } from './postgres-manager';
import { MockPostgresManager } from './mock-postgres-manager';
import { EventEmitter } from 'node:events';
import { app } from 'electron';
import { execSync } from 'node:child_process';

interface DatabaseConnection {
  projectPath: string;
  prisma: PrismaClient;
  connectionString: string;
}

/**
 * Service for managing project databases
 */
export class DatabaseService extends EventEmitter {
  private postgresManager: PostgresManager | MockPostgresManager;
  private connections: Map<string, DatabaseConnection> = new Map();
  private useMockManager: boolean = false;
  
  constructor() {
    super();
    
    // In development, check if PostgreSQL is available
    if (!app.isPackaged) {
      try {
        execSync('which postgres', { stdio: 'ignore' });
        this.postgresManager = new PostgresManager();
      } catch {
        console.log('[DATABASE] PostgreSQL not found, using mock manager for development');
        this.postgresManager = new MockPostgresManager();
        this.useMockManager = true;
      }
    } else {
      this.postgresManager = new PostgresManager();
    }
    
    // Forward PostgreSQL events
    this.postgresManager.on('postgres:started', (projectPath) => {
      this.emit('database:ready', projectPath);
    });
    
    this.postgresManager.on('postgres:stopped', (projectPath) => {
      this.emit('database:stopped', projectPath);
    });
  }
  
  /**
   * Initialize database for a project
   */
  async initializeProject(projectPath: string): Promise<void> {
    console.log(`[DATABASE] Initializing database for project: ${projectPath}`);
    await this.postgresManager.initializeProject(projectPath);
  }
  
  /**
   * Connect to a project's database
   */
  async connectProject(projectPath: string): Promise<PrismaClient> {
    // Check if already connected
    const existing = this.connections.get(projectPath);
    if (existing) {
      return existing.prisma;
    }
    
    console.log(`[DATABASE] Connecting to project: ${projectPath}`);
    
    // Start PostgreSQL if not running
    await this.postgresManager.startProject(projectPath);
    
    // Get connection string
    const connectionString = this.postgresManager.getConnectionString(projectPath);
    if (!connectionString) {
      throw new Error('Failed to get connection string');
    }
    
    // In mock mode, skip actual database operations
    if (this.useMockManager) {
      console.log(`[DATABASE] Mock mode: Simulating connection to ${projectPath}`);
      // Create a dummy Prisma client that won't be used
      const prisma = {} as PrismaClient;
      this.connections.set(projectPath, {
        projectPath,
        prisma,
        connectionString
      });
    } else {
      // Create Prisma client
      const prisma = new PrismaClient({
        datasources: {
          db: {
            url: connectionString
          }
        },
        log: ['error', 'warn']
      });
      
      // Test connection
      await prisma.$connect();
      
      // Run migrations
      await this.runMigrations(prisma);
      
      // Store connection
      this.connections.set(projectPath, {
        projectPath,
        prisma,
        connectionString
      });
    }
    
    console.log(`[DATABASE] Connected to project: ${projectPath}`);
    return this.connections.get(projectPath)!.prisma;
  }
  
  /**
   * Disconnect from a project's database
   */
  async disconnectProject(projectPath: string): Promise<void> {
    const connection = this.connections.get(projectPath);
    if (!connection) {
      return;
    }
    
    console.log(`[DATABASE] Disconnecting from project: ${projectPath}`);
    
    // Disconnect Prisma (skip in mock mode)
    if (!this.useMockManager) {
      await connection.prisma.$disconnect();
    }
    
    // Stop PostgreSQL
    await this.postgresManager.stopProject(projectPath);
    
    // Remove from connections
    this.connections.delete(projectPath);
  }
  
  /**
   * Get Prisma client for a project
   */
  getPrismaClient(projectPath: string): PrismaClient | null {
    const connection = this.connections.get(projectPath);
    return connection?.prisma || null;
  }
  
  /**
   * Run database migrations
   */
  private async runMigrations(prisma: PrismaClient): Promise<void> {
    // For now, we'll create tables manually
    // In production, we'd use Prisma Migrate
    
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS specs (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        markdown_path TEXT NOT NULL,
        parent_id TEXT,
        metadata JSONB DEFAULT '{}',
        embedding vector(1536),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS idx_specs_type ON specs(type)
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS idx_specs_parent ON specs(parent_id)
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS idx_specs_embedding ON specs USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)
    `;
    
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS spec_relationships (
        id TEXT PRIMARY KEY,
        from_spec_id TEXT NOT NULL,
        to_spec_id TEXT NOT NULL,
        relationship_type TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (from_spec_id) REFERENCES specs(id) ON DELETE CASCADE,
        FOREIGN KEY (to_spec_id) REFERENCES specs(id) ON DELETE CASCADE
      )
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS idx_relationships_from ON spec_relationships(from_spec_id)
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS idx_relationships_to ON spec_relationships(to_spec_id)
    `;
    
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS sync_state (
        id TEXT PRIMARY KEY,
        spec_id TEXT NOT NULL,
        field_name TEXT NOT NULL,
        last_sync TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        checksum TEXT NOT NULL,
        FOREIGN KEY (spec_id) REFERENCES specs(id) ON DELETE CASCADE
      )
    `;
  }
  
  /**
   * Cleanup all connections
   */
  async cleanup(): Promise<void> {
    console.log('[DATABASE] Cleaning up all connections...');
    
    const disconnectPromises = Array.from(this.connections.keys()).map(projectPath =>
      this.disconnectProject(projectPath)
    );
    
    await Promise.all(disconnectPromises);
    await this.postgresManager.cleanup();
  }
}