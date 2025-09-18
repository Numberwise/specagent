import { z } from 'zod';

// File operations
export const ListFilesArgsSchema = z.object({
  dirPath: z.string()
});

export const ReadFileArgsSchema = z.object({
  filePath: z.string()
});

export const WatchDirArgsSchema = z.object({
  dirPath: z.string()
});

export const FileItemSchema = z.object({
  name: z.string(),
  path: z.string(),
  isDirectory: z.boolean(),
  isFile: z.boolean()
});

export const FileContentSchema = z.object({
  content: z.string(),
  size: z.number(),
  modifiedAt: z.date()
});

// Git operations
export const RepoPathArgsSchema = z.object({
  repoPath: z.string()
});

export const GitDiffArgsSchema = z.object({
  repoPath: z.string(),
  staged: z.boolean().optional()
});

// Terminal operations
export const CreateTerminalArgsSchema = z.object({
  id: z.string(),
  command: z.enum(['shell', 'claude', 'codex', 'gemini']),
  args: z.array(z.string()).optional()
});

export const TerminalDataArgsSchema = z.object({
  id: z.string(),
  data: z.string()
});

export const ResizeTerminalArgsSchema = z.object({
  id: z.string(),
  cols: z.number(),
  rows: z.number()
});

export const KillTerminalArgsSchema = z.object({
  id: z.string()
});

// Agent operations
export const StartRunArgsSchema = z.object({
  storyId: z.string(),
  providers: z.array(z.enum(['anthropic', 'openai', 'google', 'ollama']))
});

export const GetRunArgsSchema = z.object({
  runId: z.string()
});

export const RunStatusSchema = z.union([
  z.literal('queued'),
  z.literal('running'),
  z.literal('done'),
  z.literal('error')
]);

export const RunSchema = z.object({
  id: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  storyId: z.string(),
  status: z.string(),
  providers: z.array(z.string()),
  logs: z.any().nullable(),
  resultPath: z.string().nullable()
});

// Settings
export const SettingsSchema = z.object({
  theme: z.enum(['light', 'dark']),
  lastRepoPath: z.string().optional(),
  windowBounds: z
    .object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number()
    })
    .optional()
});
