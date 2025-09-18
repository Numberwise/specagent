import * as fs from 'fs/promises';
import * as path from 'path';
import { Spec, SpecType } from '@specagent/shared';
import Handlebars from 'handlebars';

export class TemplateEngine {
  private templates: Map<SpecType, HandlebarsTemplateDelegate> = new Map();
  private templatesDir: string;

  constructor() {
    this.templatesDir = path.join(__dirname, 'templates');
    this.registerHelpers();
  }

  /**
   * Initialize and compile all templates
   */
  async initialize(): Promise<void> {
    const templateFiles: Record<SpecType, string> = {
      northstar: 'northstar.template.md',
      prd: 'prd.template.md',
      theme: 'theme.template.md',
      feature: 'feature.template.md',
      story: 'story.template.md',
    };

    for (const [type, filename] of Object.entries(templateFiles)) {
      const templatePath = path.join(this.templatesDir, filename);
      const templateContent = await fs.readFile(templatePath, 'utf-8');
      const compiled = Handlebars.compile(templateContent);
      this.templates.set(type as SpecType, compiled);
    }
  }

  /**
   * Register custom Handlebars helpers
   */
  private registerHelpers(): void {
    // Helper for conditional rendering
    Handlebars.registerHelper('if', function (conditional: any, options: any) {
      if (conditional) {
        return options.fn(this);
      } else {
        return options.inverse(this);
      }
    });

    // Helper for array iteration
    Handlebars.registerHelper('each', function (context: any, options: any) {
      let ret = '';
      if (context && context.length > 0) {
        for (let i = 0; i < context.length; i++) {
          ret = ret + options.fn(context[i], {
            data: {
              ...options.data,
              index: i,
            },
          });
        }
      }
      return ret;
    });

    // Helper for formatting dates
    Handlebars.registerHelper('formatDate', function (date: string) {
      return new Date(date).toLocaleString();
    });

    // Helper for joining arrays
    Handlebars.registerHelper('join', function (array: string[], separator: string) {
      return array ? array.join(separator) : '';
    });
  }

  /**
   * Generate markdown from a spec
   */
  async generateMarkdown(spec: Spec): Promise<string> {
    const template = this.templates.get(spec.type);
    if (!template) {
      throw new Error(`No template found for spec type: ${spec.type}`);
    }

    const context = this.prepareContext(spec);
    return template(context);
  }

  /**
   * Prepare context for template rendering
   */
  private prepareContext(spec: Spec): any {
    const baseContext = {
      specId: spec.specId,
      title: spec.title,
      status: spec.status,
      owner: spec.owner,
      labels: spec.labels ? spec.labels.join(', ') : '',
      lastSync: new Date().toISOString(),
    };

    // Merge spec data with base context
    return {
      ...baseContext,
      ...spec.data,
    };
  }

  /**
   * Extract spec data from rendered markdown
   */
  extractDataFromMarkdown(content: string, type: SpecType): any {
    // This method would parse the markdown and extract data
    // For now, we'll use the parser to extract field values
    // This will be implemented when we integrate the parser
    throw new Error('Not implemented yet');
  }
}