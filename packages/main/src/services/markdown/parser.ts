import { FieldAnchor, ListItemAnchor, MarkdownSyncMetadata } from '@specagent/shared';
import * as crypto from 'crypto';

export interface ParsedMarkdown {
  metadata: MarkdownSyncMetadata;
  content: string;
  fieldAnchors: Map<string, FieldAnchor>;
  listAnchors: Map<string, ListItemAnchor[]>;
}

export class MarkdownParser {
  /**
   * Parse markdown content and extract metadata, field anchors, and list anchors
   */
  parseMarkdown(content: string): ParsedMarkdown {
    const metadata = this.extractMetadata(content);
    const fieldAnchors = this.extractFieldAnchors(content);
    const listAnchors = this.extractListAnchors(content);

    return {
      metadata,
      content,
      fieldAnchors,
      listAnchors,
    };
  }

  /**
   * Extract metadata from HTML comments
   */
  private extractMetadata(content: string): MarkdownSyncMetadata {
    const metadataRegex = /<!-- SPEC-METADATA\n([\s\S]*?)\n-->/;
    const match = content.match(metadataRegex);

    if (!match) {
      throw new Error('No metadata found in markdown');
    }

    const metadataText = match[1];
    const metadata: any = {};

    // Parse key-value pairs
    const lines = metadataText.split('\n');
    for (const line of lines) {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length > 0) {
        const value = valueParts.join(':').trim();
        
        // Parse arrays and numbers
        if (value.startsWith('[') && value.endsWith(']')) {
          metadata[key.trim()] = JSON.parse(value);
        } else if (!isNaN(Number(value))) {
          metadata[key.trim()] = Number(value);
        } else {
          metadata[key.trim()] = value;
        }
      }
    }

    return metadata as MarkdownSyncMetadata;
  }

  /**
   * Extract field anchors from content
   */
  private extractFieldAnchors(content: string): Map<string, FieldAnchor> {
    const anchors = new Map<string, FieldAnchor>();
    const anchorRegex = /<!-- FIELD-ANCHOR:([\w.]+) -->\n([\s\S]*?)\n<!-- \/FIELD-ANCHOR:\1 -->/g;

    let match;
    while ((match = anchorRegex.exec(content)) !== null) {
      const fieldId = match[1];
      const fieldContent = match[2].trim();
      const start = match.index;
      const end = start + match[0].length;

      anchors.set(fieldId, {
        fieldId,
        content: fieldContent,
        start,
        end,
      });
    }

    return anchors;
  }

  /**
   * Extract list anchors from content
   */
  private extractListAnchors(content: string): Map<string, ListItemAnchor[]> {
    const anchors = new Map<string, ListItemAnchor[]>();
    const listRegex = /<!-- LIST-ANCHOR:([\w.]+) -->\n([\s\S]*?)\n<!-- \/LIST-ANCHOR:\1 -->/g;

    let match;
    while ((match = listRegex.exec(content)) !== null) {
      const fieldId = match[1];
      const listContent = match[2];
      const items: ListItemAnchor[] = [];

      // Extract individual list items
      const itemRegex = /^[-*]\s+(.+?)(?:\s*<!-- ([\w-]+):(\w+) -->)?$/gm;
      let itemMatch;
      
      while ((itemMatch = itemRegex.exec(listContent)) !== null) {
        const content = itemMatch[1].trim();
        const idType = itemMatch[2];
        const itemId = itemMatch[3] || crypto.randomBytes(8).toString('hex');

        items.push({
          itemId,
          content,
          fieldId,
        });
      }

      anchors.set(fieldId, items);
    }

    return anchors;
  }

  /**
   * Update field content in markdown
   */
  updateField(content: string, fieldId: string, newValue: string): string {
    const anchorRegex = new RegExp(
      `(<!-- FIELD-ANCHOR:${fieldId} -->\\n)[\\s\\S]*?(\\n<!-- \\/FIELD-ANCHOR:${fieldId} -->)`,
      'g'
    );

    return content.replace(anchorRegex, `$1${newValue}$2`);
  }

  /**
   * Update list content in markdown
   */
  updateList(content: string, fieldId: string, items: ListItemAnchor[]): string {
    const listContent = items
      .map(item => {
        if (fieldId.includes('acceptanceCriteria')) {
          return `- ${item.content} <!-- AC-ID:${item.itemId} -->`;
        }
        return `- ${item.content}`;
      })
      .join('\n');

    const anchorRegex = new RegExp(
      `(<!-- LIST-ANCHOR:${fieldId} -->\\n)[\\s\\S]*?(\\n<!-- \\/LIST-ANCHOR:${fieldId} -->)`,
      'g'
    );

    return content.replace(anchorRegex, `$1${listContent}$2`);
  }

  /**
   * Calculate hash of markdown content (excluding metadata)
   */
  calculateHash(content: string): string {
    // Remove metadata section before hashing
    const contentWithoutMetadata = content.replace(
      /<!-- SPEC-METADATA\n[\s\S]*?\n-->/,
      ''
    );

    return crypto
      .createHash('sha256')
      .update(contentWithoutMetadata)
      .digest('hex')
      .substring(0, 16);
  }

  /**
   * Generate field checksum for conflict detection
   */
  generateFieldChecksums(anchors: Map<string, FieldAnchor>): Record<string, string> {
    const checksums: Record<string, string> = {};

    for (const [fieldId, anchor] of anchors) {
      checksums[fieldId] = crypto
        .createHash('md5')
        .update(anchor.content)
        .digest('hex')
        .substring(0, 8);
    }

    return checksums;
  }
}