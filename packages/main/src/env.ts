import { z } from 'zod';
import { app } from 'electron';

// Define environment schema
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  // Add any required env vars here
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  GOOGLE_API_KEY: z.string().optional(),
  OLLAMA_BASE_URL: z.string().url().optional(),
  // Electron specific
  ELECTRON_IS_DEV: z.string().optional(),
  // Database
  DATABASE_URL: z.string().optional()
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(): { success: boolean; env?: Env; errors?: string[] } {
  try {
    const env = envSchema.parse(process.env);
    
    // Warnings for missing optional but recommended vars
    const warnings: string[] = [];
    
    if (!env.ANTHROPIC_API_KEY && !env.OPENAI_API_KEY && !env.GOOGLE_API_KEY) {
      warnings.push('⚠️  No AI provider API keys found. Agent features will be limited.');
    }
    
    if (app.isPackaged && !env.DATABASE_URL) {
      warnings.push('⚠️  DATABASE_URL not set. Using default SQLite location.');
    }
    
    if (warnings.length > 0) {
      console.warn('\nEnvironment warnings:');
      warnings.forEach(w => console.warn(w));
      console.warn('');
    }
    
    return { success: true, env };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      return { success: false, errors };
    }
    return { success: false, errors: ['Unknown validation error'] };
  }
}