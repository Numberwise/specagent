import { app, BrowserWindow, protocol } from 'electron';
import path from 'node:path';
import { applyCsp } from './csp.js';
import { registerFilesIpc } from './ipc/files.ipc.js';
import { registerGitIpc } from './ipc/git.ipc.js';
// import { registerTerminalIpc } from './ipc/terminal.ipc.js';
import { registerAgentsIpc } from './ipc/agents.ipc.js';
import { registerSettingsIpc } from './ipc/settings.ipc.js';
import { registerSetupIpc } from './ipc/setup.ipc.js';
import { registerEnvironmentIpc } from './ipc/environment.ipc.js';
import { registerProjectHandlers } from './ipc/projects.ipc.js';
import { registerTasksIpc } from './ipc/tasks.ipc.js';
import { registerPreferencesIpc } from './ipc/preferences.ipc.js';
import { closeDB } from './services/db.js';
import { validateEnv } from './env.js';
import { createApplicationMenu } from './menu.js';
import { environmentClient } from './services/environment-client.js';
import { setupWizard } from './services/setup-wizard.js';
import { ProjectManager, ProjectAPI } from './services/project/index.js';

console.log('[MAIN] Main module loading at', new Date().toISOString());

// Validate environment on startup
const envResult = validateEnv();
if (!envResult.success) {
  console.error('Environment validation failed:');
  envResult.errors?.forEach(err => console.error(`  - ${err}`));
  app.quit();
}

// Set up Prisma engine paths for production
if (app.isPackaged) {
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = path.join(
    process.resourcesPath,
    'prisma',
    'libquery_engine.node'
  );
  process.env.PRISMA_SCHEMA_ENGINE_BINARY = path.join(
    process.resourcesPath,
    'prisma',
    'schema-engine'
  );
}

// Disable hardware acceleration for better compatibility
app.disableHardwareAcceleration();

// Security: prevent new window creation
app.on('web-contents-created', (_, contents) => {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
});

// Handle app protocol
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, standard: true } }
]);

let mainWindow: BrowserWindow | null = null;
let projectManager: ProjectManager;
let projectAPI: ProjectAPI;

export function getMainWindow() {
  return mainWindow;
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'default',
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      preload: path.join(__dirname, '../../preload/dist/preload.js')
    }
  });

  // Apply CSP
  applyCsp(mainWindow);

  // Create application menu
  createApplicationMenu(mainWindow);

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    await mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    await mainWindow.loadFile(path.join(__dirname, '../renderer/dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  // Initialize project manager first
  console.log('[MAIN] App ready, initializing project manager...');
  projectManager = new ProjectManager();
  projectAPI = new ProjectAPI(projectManager);
  await projectManager.initialize();
  
  // Register all IPC handlers inside whenReady to ensure they're only registered once
  console.log('[MAIN] Registering IPC handlers...');
  registerFilesIpc();
  registerGitIpc();
  // registerTerminalIpc();
  registerAgentsIpc();
  registerSettingsIpc();
  registerSetupIpc();
  registerEnvironmentIpc();
  console.log('[MAIN] About to register project handlers...');
  // registerProjectHandlers(); // Disabled - using new ProjectManager instead
  registerTasksIpc();
  registerPreferencesIpc();
  console.log('[MAIN] IPC handlers registered');
  // Initialize services
  await setupWizard.initialize();
  await environmentClient.initialize();
  
  // Create main window
  await createWindow();
  
  // Setup project event forwarding
  if (mainWindow) {
    projectAPI.setupEventForwarding(mainWindow);
  }
  
  // Check if we need to show setup wizard
  const shouldShowWizard = await setupWizard.shouldShowWizard();
  if (shouldShowWizard && mainWindow) {
    // Send event to renderer to show wizard
    mainWindow.webContents.send('show-setup-wizard');
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Cleanup on quit
app.on('before-quit', async () => {
  await closeDB();
  environmentClient.cleanup();
  
  // Clean up database connections
  if (projectManager) {
    const databaseService = projectManager.getDatabaseService();
    await databaseService.cleanup();
  }
});
