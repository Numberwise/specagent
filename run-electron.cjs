#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Get the electron binary path
const electronPath = require('electron');

// Start Electron with the main file
const electron = spawn(electronPath, ['.'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'development',
    ELECTRON_IS_DEV: '1'
  },
  cwd: __dirname
});

electron.on('close', (code) => {
  process.exit(code);
});