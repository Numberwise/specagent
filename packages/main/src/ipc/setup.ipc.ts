import { ipcMain, shell, BrowserWindow } from 'electron';
import { setupWizard } from '../services/setup-wizard.js';
import { environmentClient } from '../services/environment-client.js';

export function registerSetupIpc() {
  // Check setup state
  ipcMain.handle('setup:checkState', async () => {
    return environmentClient.checkSetupState();
  });

  // Open Docker download page
  ipcMain.handle('setup:installDocker', async () => {
    const platform = process.platform;
    let downloadUrl = 'https://www.docker.com/products/docker-desktop';
    
    if (platform === 'darwin') {
      // macOS - check if Apple Silicon
      const isAppleSilicon = process.arch === 'arm64';
      downloadUrl = isAppleSilicon 
        ? 'https://desktop.docker.com/mac/main/arm64/Docker.dmg'
        : 'https://desktop.docker.com/mac/main/amd64/Docker.dmg';
    } else if (platform === 'win32') {
      downloadUrl = 'https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe';
    }
    
    await shell.openExternal(downloadUrl);
  });

  // Install environment
  ipcMain.handle('setup:installEnvironment', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    
    try {
      // Subscribe to progress updates
      const unsubscribe = environmentClient.on('install-progress', (progress) => {
        if (window && !window.isDestroyed()) {
          window.webContents.send('setup:installProgress', progress);
        }
      });

      await environmentClient.installEnvironment({
        workspace: '~/Projects' // Default, will be updated later
      });

      unsubscribe();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Installation failed' 
      };
    }
  });

  // Save configuration and complete setup
  ipcMain.handle('setup:completeSetup', async (_, config: {
    workspace: string;
    apiKeys: {
      anthropic?: string;
      openai?: string;
      google?: string;
    };
  }) => {
    await setupWizard.completeSetup(config);
    return { success: true };
  });

  // Skip wizard
  ipcMain.handle('setup:skipWizard', async () => {
    await setupWizard.skipWizard();
    return { success: true };
  });

  // Open workspace directory dialog
  ipcMain.handle('dialog:showOpenDialog', async (event, options) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return { canceled: true, filePaths: [] };
    
    const { dialog } = await import('electron');
    return dialog.showOpenDialog(window, options);
  });
}