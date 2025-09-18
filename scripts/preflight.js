#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync } from 'fs';
import chalk from 'chalk';
import ora from 'ora';

const checks = [];
let hasErrors = false;

// Helper to run command and capture output
function runCommand(command, options = {}) {
  try {
    return execSync(command, { 
      encoding: 'utf8', 
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options 
    });
  } catch (error) {
    if (options.allowFailure) {
      return error.stdout || error.message;
    }
    throw error;
  }
}

// Check decorator
function check(name, fn) {
  checks.push({ name, fn });
}

// 1. TypeScript Check (noEmit) for all packages
check('TypeScript Compilation', async () => {
  const packages = ['main', 'preload', 'renderer', 'orchestrator', 'shared'];
  const spinner = ora('Checking TypeScript in all packages...').start();
  
  try {
    for (const pkg of packages) {
      spinner.text = `Checking TypeScript in ${pkg}...`;
      runCommand(`cd packages/${pkg} && npx tsc --noEmit`, { silent: true });
    }
    spinner.succeed('TypeScript check passed for all packages');
  } catch (error) {
    spinner.fail(`TypeScript errors found`);
    hasErrors = true;
    throw error;
  }
});

// 2. Bundle Checks
check('Bundle Validation', async () => {
  const spinner = ora('Validating bundles...').start();
  
  try {
    // Check main and preload with tsup
    spinner.text = 'Building main package...';
    runCommand('cd packages/main && pnpm tsup --no-config src/main.ts --format cjs --no-dts --silent', { silent: true });
    
    spinner.text = 'Building preload package...';
    runCommand('cd packages/preload && pnpm tsup --no-config src/preload.ts --format cjs --no-dts --silent', { silent: true });
    
    // Check renderer with vite
    spinner.text = 'Building renderer package...';
    runCommand('cd packages/renderer && npx vite build --mode production', { silent: true });
    
    spinner.succeed('Bundle validation passed');
  } catch (error) {
    spinner.fail('Bundle validation failed');
    hasErrors = true;
    throw error;
  }
});

// 3. Native Modules ABI Check
check('Native Modules', async () => {
  const spinner = ora('Checking native modules...').start();
  
  try {
    // Check if native modules are built
    const nativeModules = [
      'node_modules/.pnpm/node-pty@1.0.0/node_modules/node-pty/build/Release/pty.node',
      'node_modules/.pnpm/better-sqlite3@11.8.1/node_modules/better-sqlite3/build/Release/better_sqlite3.node'
    ];
    
    let needsRebuild = false;
    for (const module of nativeModules) {
      if (!existsSync(module)) {
        needsRebuild = true;
        break;
      }
    }
    
    if (needsRebuild) {
      spinner.text = 'Rebuilding native modules...';
      runCommand('pnpm rebuild better-sqlite3 node-pty', { silent: true });
    }
    
    spinner.succeed('Native modules ready');
  } catch (error) {
    spinner.fail('Native module check failed');
    hasErrors = true;
    throw error;
  }
});

// 4. Prisma Sanity Check
check('Prisma Setup', async () => {
  const spinner = ora('Checking Prisma setup...').start();
  
  try {
    spinner.text = 'Generating Prisma client...';
    runCommand('cd packages/main && pnpm prisma generate', { silent: true });
    
    spinner.text = 'Checking migration status...';
    const migrationStatus = runCommand('cd packages/main && pnpm prisma migrate status', { 
      silent: true, 
      allowFailure: true 
    });
    
    if (migrationStatus.includes('Following migration have not yet been applied')) {
      spinner.warn('Pending migrations detected - run "pnpm prisma migrate dev" if needed');
    } else {
      spinner.succeed('Prisma setup valid');
    }
  } catch (error) {
    spinner.fail('Prisma check failed');
    hasErrors = true;
    throw error;
  }
});

// 5. ESLint & Prettier
check('Code Quality', async () => {
  const spinner = ora('Running linters...').start();
  
  try {
    spinner.text = 'Running ESLint...';
    runCommand('pnpm -r lint', { silent: true });
    
    spinner.text = 'Checking formatting...';
    runCommand('pnpm format:check', { silent: true });
    
    spinner.succeed('Code quality checks passed');
  } catch (error) {
    spinner.fail('Code quality checks failed');
    hasErrors = true;
    throw error;
  }
});

// 6. Asset Existence Check
check('Asset Verification', async () => {
  const spinner = ora('Verifying required assets...').start();
  
  try {
    const requiredAssets = [
      'resources/icon.png',
      'resources/icon.icns',
      'resources/icon.ico',
      'packages/main/dist/main.cjs',
      'packages/preload/dist/preload.cjs',
      'packages/renderer/dist/index.html',
      'packages/main/prisma/schema.prisma'
    ];
    
    let missingAssets = [];
    for (const asset of requiredAssets) {
      if (!existsSync(asset)) {
        missingAssets.push(asset);
      }
    }
    
    if (missingAssets.length > 0) {
      spinner.fail(`Missing assets: ${missingAssets.join(', ')}`);
      hasErrors = true;
      throw new Error(`Missing required assets`);
    }
    
    spinner.succeed('All required assets present');
  } catch (error) {
    spinner.fail('Asset verification failed');
    hasErrors = true;
    throw error;
  }
});

// 7. Quick Packaging Test
check('Quick Packaging Test', async () => {
  const spinner = ora('Running quick packaging test...').start();
  
  try {
    spinner.text = 'Testing electron-builder --dir (unpacked)...';
    runCommand('npx electron-builder --dir --publish never', { silent: true, timeout: 120000 });
    
    spinner.succeed('Quick packaging test passed');
  } catch (error) {
    spinner.fail('Quick packaging test failed');
    hasErrors = true;
    throw error;
  }
});

// Main execution
async function runPreflight() {
  console.log(chalk.blue.bold('\n🚀 Running SpecAgent Preflight Checks\n'));
  
  for (const { name, fn } of checks) {
    console.log(chalk.yellow(`\n▶ ${name}`));
    try {
      await fn();
    } catch (error) {
      console.error(chalk.red(`\n✗ ${name} failed:`));
      console.error(error.message);
    }
  }
  
  console.log('\n' + chalk.gray('─'.repeat(50)) + '\n');
  
  if (hasErrors) {
    console.log(chalk.red.bold('✗ Preflight checks failed!'));
    console.log(chalk.yellow('\nPlease fix the errors above before building.\n'));
    process.exit(1);
  } else {
    console.log(chalk.green.bold('✓ All preflight checks passed!'));
    console.log(chalk.green('\nYour project is ready to build.\n'));
  }
}

// Run preflight
runPreflight().catch(console.error);