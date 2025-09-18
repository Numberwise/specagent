import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/main.ts'],
  format: ['cjs'],
  outExtension: ({ format }) => ({ js: '.cjs' }),
  dts: false,
  sourcemap: false,
  clean: true,
  noExternal: ['zod', 'chokidar', 'electron-store', 'pino'], // Bundle only specific deps
  external: ['electron', 'better-sqlite3', 'node-pty', '@prisma/client', '@prisma/engines'],
  platform: 'node',
  target: 'node18'
});
