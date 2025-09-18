import * as fs from 'fs/promises';
import * as path from 'path';
import { watch, FSWatcher } from 'chokidar';
import { PrismaClient } from '@prisma/client';
import { 
  Spec, 
  SpecType, 
  FieldConflict, 
  SyncConflict,
  MarkdownSyncMetadata 
} from '@specagent/shared';
import { MarkdownParser } from './parser';
import { TemplateEngine } from './template-engine';
import * as crypto from 'crypto';

export interface SyncOptions {
  projectPath: string;
  specFolder?: string; // Default: 'specs'
  watchEnabled?: boolean;
  conflictStrategy?: 'db-wins' | 'md-wins' | 'manual';
}

export class MarkdownSyncService {
  private parser: MarkdownParser;
  private templateEngine: TemplateEngine;
  private watcher?: FSWatcher;
  private syncInProgress = new Set<string>();

  constructor(
    private prisma: PrismaClient,
    private options: SyncOptions
  ) {
    this.parser = new MarkdownParser();
    this.templateEngine = new TemplateEngine();
  }

  /**
   * Initialize the sync service
   */
  async initialize(): Promise<void> {
    await this.templateEngine.initialize();
    
    // Ensure specs directory exists
    const specsDir = this.getSpecsDirectory();
    await fs.mkdir(specsDir, { recursive: true });

    if (this.options.watchEnabled) {
      await this.startWatcher();
    }
  }

  /**
   * Sync a spec from DB to markdown
   */
  async syncSpecToMarkdown(spec: Spec): Promise<void> {
    if (this.syncInProgress.has(spec.specId)) {
      return; // Avoid circular sync
    }

    try {
      this.syncInProgress.add(spec.specId);

      // Generate markdown content
      const markdown = await this.templateEngine.generateMarkdown(spec);
      
      // Calculate hash
      const mdHash = this.parser.calculateHash(markdown);

      // Determine file path
      const filePath = this.getMarkdownPath(spec);
      await fs.mkdir(path.dirname(filePath), { recursive: true });

      // Write file
      await fs.writeFile(filePath, markdown, 'utf-8');

      // Update spec with sync info
      await this.prisma.spec.update({
        where: { id: spec.id },
        data: {
          mdPath: path.relative(this.options.projectPath, filePath),
          mdHash,
          syncStatus: 'synced',
        },
      });

      // Update sync state
      await this.updateSyncState(spec.specId, 'db', markdown);
    } finally {
      this.syncInProgress.delete(spec.specId);
    }
  }

  /**
   * Sync a markdown file to DB
   */
  async syncMarkdownToDb(filePath: string): Promise<void> {
    const content = await fs.readFile(filePath, 'utf-8');
    const parsed = this.parser.parseMarkdown(content);
    const specId = parsed.metadata.specId;

    if (this.syncInProgress.has(specId)) {
      return; // Avoid circular sync
    }

    try {
      this.syncInProgress.add(specId);

      // Find existing spec
      const existingSpec = await this.prisma.spec.findUnique({
        where: { specId },
      });

      if (!existingSpec) {
        // Create new spec from markdown
        await this.createSpecFromMarkdown(parsed, filePath);
      } else {
        // Check for conflicts
        const conflicts = await this.detectConflicts(existingSpec, parsed);
        
        if (conflicts.length > 0) {
          await this.handleConflicts(existingSpec, parsed, conflicts);
        } else {
          // Update spec
          await this.updateSpecFromMarkdown(existingSpec, parsed, filePath);
        }
      }

      // Update sync state
      await this.updateSyncState(specId, 'markdown', content);
    } finally {
      this.syncInProgress.delete(specId);
    }
  }

  /**
   * Create a new spec from markdown
   */
  private async createSpecFromMarkdown(
    parsed: any,
    filePath: string
  ): Promise<void> {
    const { metadata, fieldAnchors, listAnchors } = parsed;
    
    // Extract data from anchors
    const data = this.extractDataFromAnchors(
      metadata.type,
      fieldAnchors,
      listAnchors
    );

    const mdPath = path.relative(this.options.projectPath, filePath);
    const mdHash = this.parser.calculateHash(parsed.content);

    await this.prisma.spec.create({
      data: {
        specId: metadata.specId,
        type: metadata.type,
        title: data.title || 'Untitled',
        status: metadata.status,
        owner: metadata.owner,
        data: JSON.stringify(data),
        mdPath,
        mdHash,
        syncStatus: 'synced',
        projectId: await this.getProjectId(),
      },
    });
  }

  /**
   * Update a spec from markdown
   */
  private async updateSpecFromMarkdown(
    spec: any,
    parsed: any,
    filePath: string
  ): Promise<void> {
    const { metadata, fieldAnchors, listAnchors } = parsed;
    
    // Extract data from anchors
    const data = this.extractDataFromAnchors(
      metadata.type,
      fieldAnchors,
      listAnchors
    );

    const mdPath = path.relative(this.options.projectPath, filePath);
    const mdHash = this.parser.calculateHash(parsed.content);

    await this.prisma.spec.update({
      where: { id: spec.id },
      data: {
        title: data.title || spec.title,
        status: metadata.status,
        owner: metadata.owner,
        data: JSON.stringify(data),
        mdPath,
        mdHash,
        syncStatus: 'synced',
      },
    });

    // Record history
    await this.prisma.specHistory.create({
      data: {
        specId: spec.id,
        action: 'synced',
        changes: JSON.stringify({ source: 'markdown' }),
        source: 'markdown',
      },
    });
  }

  /**
   * Extract data from field and list anchors
   */
  private extractDataFromAnchors(
    type: SpecType,
    fieldAnchors: Map<string, any>,
    listAnchors: Map<string, any>
  ): any {
    const data: any = {};

    // Extract field values
    for (const [fieldId, anchor] of fieldAnchors) {
      const parts = fieldId.split('.');
      let current = data;
      
      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }
      
      current[parts[parts.length - 1]] = anchor.content;
    }

    // Extract list values
    for (const [fieldId, items] of listAnchors) {
      const parts = fieldId.split('.');
      let current = data;
      
      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }
      
      current[parts[parts.length - 1]] = items.map((item: any) => {
        if (fieldId.includes('acceptanceCriteria')) {
          return {
            id: item.itemId,
            text: item.content,
            must: item.content.includes('[MUST]'),
          };
        }
        return item.content;
      });
    }

    return data;
  }

  /**
   * Detect conflicts between DB and markdown
   */
  private async detectConflicts(
    spec: any,
    parsed: any
  ): Promise<FieldConflict[]> {
    const syncState = await this.prisma.syncState.findUnique({
      where: { specId: spec.specId },
    });

    if (!syncState) {
      return []; // No previous sync, no conflicts
    }

    const conflicts: FieldConflict[] = [];
    const dbData = JSON.parse(spec.data);
    const mdData = this.extractDataFromAnchors(
      spec.type,
      parsed.fieldAnchors,
      parsed.listAnchors
    );

    // Compare checksums
    const dbChecksums = this.calculateDataChecksums(dbData);
    const mdChecksums = this.calculateDataChecksums(mdData);
    const baseChecksums = JSON.parse(syncState.fieldChecksums);

    for (const fieldPath of Object.keys({
      ...dbChecksums,
      ...mdChecksums,
    })) {
      const dbChecksum = dbChecksums[fieldPath];
      const mdChecksum = mdChecksums[fieldPath];
      const baseChecksum = baseChecksums[fieldPath];

      if (dbChecksum !== mdChecksum) {
        if (dbChecksum !== baseChecksum && mdChecksum !== baseChecksum) {
          // Both changed - conflict!
          conflicts.push({
            fieldPath,
            dbValue: this.getFieldValue(dbData, fieldPath),
            mdValue: this.getFieldValue(mdData, fieldPath),
            baseValue: baseChecksum ? this.getFieldValue(dbData, fieldPath) : undefined,
          });
        }
      }
    }

    return conflicts;
  }

  /**
   * Handle conflicts based on strategy
   */
  private async handleConflicts(
    spec: any,
    parsed: any,
    conflicts: FieldConflict[]
  ): Promise<void> {
    const strategy = this.options.conflictStrategy || 'manual';

    if (strategy === 'db-wins') {
      // Re-sync from DB to markdown
      await this.syncSpecToMarkdown(spec);
    } else if (strategy === 'md-wins') {
      // Continue with markdown update
      await this.updateSpecFromMarkdown(spec, parsed, '');
    } else {
      // Store conflict for manual resolution
      const conflictData: SyncConflict = {
        specId: spec.specId,
        conflicts,
        detectedAt: new Date().toISOString(),
      };

      await this.prisma.syncState.update({
        where: { specId: spec.specId },
        data: {
          conflictData: JSON.stringify(conflictData),
        },
      });

      await this.prisma.spec.update({
        where: { id: spec.id },
        data: { syncStatus: 'conflict' },
      });
    }
  }

  /**
   * Calculate checksums for data fields
   */
  private calculateDataChecksums(data: any): Record<string, string> {
    const checksums: Record<string, string> = {};
    
    const traverse = (obj: any, path: string[] = []) => {
      for (const [key, value] of Object.entries(obj)) {
        const fieldPath = [...path, key].join('.');
        
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          traverse(value, [...path, key]);
        } else {
          const valueStr = JSON.stringify(value);
          checksums[fieldPath] = crypto
            .createHash('md5')
            .update(valueStr)
            .digest('hex')
            .substring(0, 8);
        }
      }
    };
    
    traverse(data);
    return checksums;
  }

  /**
   * Get field value by path
   */
  private getFieldValue(data: any, fieldPath: string): any {
    const parts = fieldPath.split('.');
    let current = data;
    
    for (const part of parts) {
      if (current === undefined || current === null) {
        return undefined;
      }
      current = current[part];
    }
    
    return current;
  }

  /**
   * Update sync state
   */
  private async updateSyncState(
    specId: string,
    source: 'db' | 'markdown',
    content: string
  ): Promise<void> {
    const parsed = source === 'markdown' 
      ? this.parser.parseMarkdown(content)
      : null;

    let fieldChecksums: Record<string, string>;
    
    if (source === 'markdown' && parsed) {
      const data = this.extractDataFromAnchors(
        parsed.metadata.type as SpecType,
        parsed.fieldAnchors,
        parsed.listAnchors
      );
      fieldChecksums = this.calculateDataChecksums(data);
    } else {
      // Calculate from DB
      const spec = await this.prisma.spec.findUnique({
        where: { specId },
      });
      if (!spec) return;
      
      const data = JSON.parse(spec.data);
      fieldChecksums = this.calculateDataChecksums(data);
    }

    await this.prisma.syncState.upsert({
      where: { specId },
      create: {
        specId,
        fieldChecksums: JSON.stringify(fieldChecksums),
        lastSyncedAt: new Date(),
        lastSource: source,
      },
      update: {
        fieldChecksums: JSON.stringify(fieldChecksums),
        lastSyncedAt: new Date(),
        lastSource: source,
        conflictData: null, // Clear conflicts on successful sync
      },
    });
  }

  /**
   * Start file watcher
   */
  private async startWatcher(): Promise<void> {
    const specsDir = this.getSpecsDirectory();
    
    this.watcher = watch(specsDir, {
      ignored: /(^|[\/\\])\../,
      persistent: true,
      awaitWriteFinish: {
        stabilityThreshold: 1000,
        pollInterval: 100,
      },
    });

    this.watcher.on('change', async (filePath: string) => {
      if (filePath.endsWith('.md')) {
        await this.syncMarkdownToDb(filePath);
      }
    });

    this.watcher.on('add', async (filePath: string) => {
      if (filePath.endsWith('.md')) {
        await this.syncMarkdownToDb(filePath);
      }
    });
  }

  /**
   * Stop file watcher
   */
  async stopWatcher(): Promise<void> {
    if (this.watcher) {
      await this.watcher.close();
    }
  }

  /**
   * Get specs directory
   */
  private getSpecsDirectory(): string {
    return path.join(
      this.options.projectPath,
      this.options.specFolder || 'specs'
    );
  }

  /**
   * Get markdown file path for a spec
   */
  private getMarkdownPath(spec: Spec): string {
    const specsDir = this.getSpecsDirectory();
    const typeDir = path.join(specsDir, spec.type);
    const filename = `${spec.specId}-${this.slugify(spec.title)}.md`;
    return path.join(typeDir, filename);
  }

  /**
   * Convert title to slug
   */
  private slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  /**
   * Get project ID from path
   */
  private async getProjectId(): Promise<string> {
    const project = await this.prisma.project.findUnique({
      where: { path: this.options.projectPath },
    });
    
    if (!project) {
      throw new Error(`No project found for path: ${this.options.projectPath}`);
    }
    
    return project.id;
  }
}