export const APP_NAME = 'SpecAgent';
export const APP_VERSION = '1.0.0';

export const ALLOWED_COMMANDS = ['shell', 'claude', 'codex', 'gemini'] as const;
export type AllowedCommand = (typeof ALLOWED_COMMANDS)[number];

export const PROVIDERS = ['anthropic', 'openai', 'google', 'ollama'] as const;

export const VIEW_MODES = ['constraints', 'file-explorer', 'story', 'branches'] as const;
export type ViewMode = (typeof VIEW_MODES)[number];

export const ROUTES = {
  STORY_DEFINITION: '/story',
  AGENT_COMPETITION: '/agents',
  IMPLEMENTATION_REVIEW: '/review',
  PROCESS_AUDIT: '/audit'
} as const;

export const THEME_OPTIONS = ['light', 'dark'] as const;
export type Theme = (typeof THEME_OPTIONS)[number];
