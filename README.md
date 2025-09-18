# SpecAgent

A secure, spec-driven Electron desktop app for multi-agent code generation with Anthropic Claude, OpenAI GPT-4, and Google Gemini.

## Quick Start

```bash
# Install dependencies
cd specagent
pnpm install

# Initialize Prisma and run migrations
cd packages/main
pnpm prisma:migrate:dev

# Development mode
cd ../..
pnpm dev

# Build for distribution
pnpm dist
```

## Architecture

- **Electron + React + TypeScript** with secure IPC
- **Mantine UI** with light/dark theme support
- **Prisma** with SQLite for local data storage
- **Terminal integration** via node-pty and xterm.js
- **Multi-agent orchestrator** for parallel model execution
- **pnpm workspaces** for monorepo management

## Security Features

- Context isolation and sandboxing enabled
- Strict CSP applied
- All IPC payloads validated with zod
- CLI allowlist for terminal commands
- No API keys exposed to renderer

## Adding Real Provider SDKs

To integrate actual AI providers:

1. **Install SDKs in orchestrator package:**
```bash
cd packages/orchestrator
pnpm add @anthropic-ai/sdk openai @google/generative-ai
```

2. **Update provider implementations:**
```typescript
// packages/orchestrator/src/providers/anthropic.ts
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Replace mock with real implementation
const response = await anthropic.messages.create({
  model: 'claude-3-opus-20240229',
  messages: [{ role: 'user', content: storyContent }],
  stream: true
});
```

3. **Handle streaming responses:**
```typescript
for await (const chunk of response) {
  if (chunk.type === 'content_block_delta') {
    onProgress(totalTokens);
    // Process chunk.delta.text
  }
}
```

4. **Pass API keys from main process:**
```typescript
// In main process when starting run
process.env.ANTHROPIC_API_KEY = getSecureApiKey('anthropic');
```

## Development Commands

```bash
# Run Prisma migrations
pnpm -C packages/main prisma:migrate:dev

# Generate Prisma client
pnpm -C packages/main prisma:generate

# Run in development mode
pnpm dev

# Build all packages
pnpm build

# Create distribution
pnpm dist

# Lint all packages
pnpm lint

# Format all packages
pnpm format
```

## Package Structure

- `packages/main` - Electron main process with Prisma
- `packages/preload` - Secure contextBridge API
- `packages/renderer` - React UI with Vite
- `packages/orchestrator` - Multi-agent runtime
- `packages/shared` - Shared types and schemas