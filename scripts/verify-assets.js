#!/usr/bin/env node

import { existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// Asset definitions with validation rules
const requiredAssets = [
  // Icons
  {
    path: 'resources/icon.png',
    type: 'file',
    minSize: 1024, // At least 1KB
    description: 'Application icon (PNG format)'
  },
  {
    path: 'resources/icon.icns',
    type: 'file',
    minSize: 1024,
    description: 'macOS application icon'
  },
  {
    path: 'resources/icon.ico',
    type: 'file',
    minSize: 1024,
    description: 'Windows application icon'
  },
  
  // Build outputs
  {
    path: 'packages/main/dist/main.cjs',
    type: 'file',
    minSize: 1024,
    description: 'Main process bundle',
    prebuild: true
  },
  {
    path: 'packages/preload/dist/preload.cjs',
    type: 'file',
    minSize: 1024,
    description: 'Preload script bundle',
    prebuild: true
  },
  {
    path: 'packages/renderer/dist/index.html',
    type: 'file',
    minSize: 100,
    description: 'Renderer HTML entry',
    prebuild: true
  },
  
  // Prisma files
  {
    path: 'packages/main/prisma/schema.prisma',
    type: 'file',
    description: 'Prisma schema definition'
  },
  {
    path: 'packages/main/node_modules/.prisma/client',
    type: 'directory',
    description: 'Generated Prisma client',
    prebuild: true
  },
  
  // Native modules
  {
    path: 'node_modules/.pnpm/node-pty@1.0.0/node_modules/node-pty/build/Release/pty.node',
    type: 'file',
    description: 'node-pty native module',
    prebuild: true
  },
  {
    path: 'node_modules/.pnpm/better-sqlite3@11.8.1/node_modules/better-sqlite3/build/Release/better_sqlite3.node',
    type: 'file',
    description: 'better-sqlite3 native module',
    prebuild: true
  },
  
  // Configuration files
  {
    path: 'electron-builder.yml',
    type: 'file',
    description: 'Electron Builder configuration'
  },
  {
    path: 'package.json',
    type: 'file',
    description: 'Root package.json'
  }
];

function verifyAsset(asset) {
  const fullPath = join(rootDir, asset.path);
  
  if (!existsSync(fullPath)) {
    return {
      success: false,
      message: `Missing: ${asset.path}`,
      description: asset.description,
      prebuild: asset.prebuild
    };
  }
  
  const stats = statSync(fullPath);
  
  if (asset.type === 'file' && stats.isDirectory()) {
    return {
      success: false,
      message: `Expected file but found directory: ${asset.path}`,
      description: asset.description
    };
  }
  
  if (asset.type === 'directory' && !stats.isDirectory()) {
    return {
      success: false,
      message: `Expected directory but found file: ${asset.path}`,
      description: asset.description
    };
  }
  
  if (asset.minSize && stats.size < asset.minSize) {
    return {
      success: false,
      message: `File too small (${stats.size} bytes < ${asset.minSize} bytes): ${asset.path}`,
      description: asset.description
    };
  }
  
  return {
    success: true,
    message: `✓ ${asset.path}`,
    description: asset.description,
    size: stats.size
  };
}

console.log(chalk.blue.bold('\n🔍 Verifying SpecAgent Assets\n'));

const results = requiredAssets.map(verifyAsset);
const failures = results.filter(r => !r.success);
const prebuildFailures = failures.filter(f => f.prebuild);

// Display results
console.log(chalk.gray('Core Assets:'));
results.filter(r => !r.prebuild).forEach(result => {
  if (result.success) {
    console.log(chalk.green(result.message));
  } else {
    console.log(chalk.red(result.message));
    console.log(chalk.gray(`  → ${result.description}`));
  }
});

console.log(chalk.gray('\nBuild Outputs:'));
results.filter(r => r.prebuild).forEach(result => {
  if (result.success) {
    console.log(chalk.green(result.message));
  } else {
    console.log(chalk.yellow(result.message));
    console.log(chalk.gray(`  → ${result.description}`));
  }
});

// Summary
console.log('\n' + chalk.gray('─'.repeat(50)) + '\n');

if (failures.length === 0) {
  console.log(chalk.green.bold('✓ All assets verified successfully!\n'));
  process.exit(0);
} else {
  console.log(chalk.red.bold(`✗ ${failures.length} assets failed verification\n`));
  
  if (prebuildFailures.length > 0) {
    console.log(chalk.yellow('Tip: Run "pnpm build" to generate missing build outputs\n'));
  }
  
  process.exit(1);
}