import { ipcMain, BrowserWindow } from 'electron';
import { environmentClient } from '../services/environment-client.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export function registerEnvironmentIpc() {
  // Get environment status
  ipcMain.handle('environment:status', async () => {
    return environmentClient.checkHealth();
  });

  // Scan for running services on ports
  ipcMain.handle('environment:scanPorts', async () => {
    return environmentClient.scanPorts();
  });

  // Restart environment
  ipcMain.handle('environment:restart', async () => {
    try {
      // Stop container
      await execAsync('docker stop specagent-runtime');
      
      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Start container
      await execAsync('docker start specagent-runtime');
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to restart environment' 
      };
    }
  });

  // Get container logs
  ipcMain.handle('environment:logs', async (_, options?: { tail?: number }) => {
    try {
      const tailArg = options?.tail ? `--tail ${options.tail}` : '';
      const { stdout } = await execAsync(`docker logs specagent-runtime ${tailArg}`);
      return { success: true, logs: stdout };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to get logs' 
      };
    }
  });

  // Subscribe to health updates
  environmentClient.on('health:update', (status) => {
    const windows = BrowserWindow.getAllWindows();
    windows.forEach(window => {
      if (!window.isDestroyed()) {
        window.webContents.send('environment:healthUpdate', status);
      }
    });
  });

  // Subscribe to port updates
  environmentClient.on('ports:update', (ports) => {
    const windows = BrowserWindow.getAllWindows();
    windows.forEach(window => {
      if (!window.isDestroyed()) {
        window.webContents.send('environment:portsUpdate', ports);
      }
    });
  });
}