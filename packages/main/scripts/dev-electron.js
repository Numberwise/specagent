#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Get the electron binary path
const electronPath = require('electron');

// Path to the main file
const mainPath = path.join(__dirname, '..', 'dist', 'main.cjs');

// Check if the main file exists
if (!fs.existsSync(mainPath)) {
  console.error('Main file not found. Please run "pnpm build" first.');
  process.exit(1);
}

// Start Electron with the main file
const electron = spawn(electronPath, [mainPath], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'development'
  }
});

electron.on('close', (code) => {
  process.exit(code);
});