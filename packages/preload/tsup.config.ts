import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/preload.ts'],
  format: ['cjs'],
  dts: false,
  sourcemap: false,
  clean: true,
  noExternal: ['zod'], // Bundle zod
  external: ['electron'],
  platform: 'node',
  target: 'node18'
});
