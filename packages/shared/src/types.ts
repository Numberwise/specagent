import { z } from 'zod';
import * as schemas from './schemas.js';

// File types
export type ListFilesArgs = z.infer<typeof schemas.ListFilesArgsSchema>;
export type ReadFileArgs = z.infer<typeof schemas.ReadFileArgsSchema>;
export type WatchDirArgs = z.infer<typeof schemas.WatchDirArgsSchema>;
export type FileItem = z.infer<typeof schemas.FileItemSchema>;
export type FileContent = z.infer<typeof schemas.FileContentSchema>;

// Git types
export type RepoPathArgs = z.infer<typeof schemas.RepoPathArgsSchema>;
export type GitDiffArgs = z.infer<typeof schemas.GitDiffArgsSchema>;

// Terminal types
export type CreateTerminalArgs = z.infer<typeof schemas.CreateTerminalArgsSchema>;
export type TerminalDataArgs = z.infer<typeof schemas.TerminalDataArgsSchema>;
export type ResizeTerminalArgs = z.infer<typeof schemas.ResizeTerminalArgsSchema>;
export type KillTerminalArgs = z.infer<typeof schemas.KillTerminalArgsSchema>;

// Agent types
export type StartRunArgs = z.infer<typeof schemas.StartRunArgsSchema>;
export type GetRunArgs = z.infer<typeof schemas.GetRunArgsSchema>;
export type RunStatus = z.infer<typeof schemas.RunStatusSchema>;
export type Run = z.infer<typeof schemas.RunSchema>;

// Settings types
export type Settings = z.infer<typeof schemas.SettingsSchema>;

// Provider types
export type Provider = 'anthropic' | 'openai' | 'google' | 'ollama';

// Progress event types
export interface ProgressEvent {
  runId: string;
  provider: Provider;
  stage: 'connecting' | 'prompting' | 'streaming' | 'complete';
  message?: string;
  tokens?: number;
  error?: string;
}

// Result types
export interface RunResult {
  outputPath: string;
  logs: any;
  providers: {
    [key in Provider]?: {
      success: boolean;
      response?: string;
      error?: string;
      tokens?: number;
      duration?: number;
    };
  };
}

// IPC event names
export const IPC_CHANNELS = {
  // Files
  FILES_LIST: 'files:list',
  FILES_READ: 'files:read',
  FILES_WATCH_START: 'files:watch:start',
  FILES_WATCH_STOP: 'files:watch:stop',
  FILES_CHANGED: 'files:changed',

  // Git
  GIT_BRANCHES: 'git:branches',
  GIT_STATUS: 'git:status',
  GIT_DIFF: 'git:diff',

  // Terminal
  TERMINAL_CREATE: 'terminal:create',
  TERMINAL_WRITE: 'terminal:write',
  TERMINAL_RESIZE: 'terminal:resize',
  TERMINAL_KILL: 'terminal:kill',
  TERMINAL_DATA: 'terminal:data',
  TERMINAL_EXIT: 'terminal:exit',

  // Agents
  AGENTS_START_RUN: 'agents:startRun',
  AGENTS_GET_RUN: 'agents:getRun',
  AGENTS_LIST_RUNS: 'agents:listRuns',
  AGENTS_PROGRESS: 'agents:progress',
  AGENTS_COMPLETE: 'agents:complete',
  AGENTS_ERROR: 'agents:error',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set'
} as const;

// Export spec types
export * from './types/spec.types.js';
