import { Menu, MenuItemConstructorOptions, app, shell, BrowserWindow } from 'electron';
import { isDev } from './config';

export function createApplicationMenu(mainWindow: BrowserWindow): void {
  const template: MenuItemConstructorOptions[] = [
    {
      label: app.getName(),
      submenu: [
        { label: `About ${app.getName()}`, role: 'about' },
        { type: 'separator' },
        { label: 'Preferences...', accelerator: 'Cmd+,', click: () => {
          mainWindow.webContents.send('menu:preferences');
        }},
        { type: 'separator' },
        { label: 'Services', role: 'services', submenu: [] },
        { type: 'separator' },
        { label: `Hide ${app.getName()}`, accelerator: 'Cmd+H', role: 'hide' },
        { label: 'Hide Others', accelerator: 'Cmd+Option+H', role: 'hideOthers' },
        { label: 'Show All', role: 'unhide' },
        { type: 'separator' },
        { label: `Quit ${app.getName()}`, accelerator: 'Cmd+Q', role: 'quit' }
      ]
    },
    {
      label: 'File',
      submenu: [
        { label: 'New Story', accelerator: 'Cmd+N', click: () => {
          mainWindow.webContents.send('menu:new-story');
        }},
        { label: 'Open Project...', accelerator: 'Cmd+O', click: () => {
          mainWindow.webContents.send('menu:open-project');
        }},
        { type: 'separator' },
        { label: 'Save', accelerator: 'Cmd+S', click: () => {
          mainWindow.webContents.send('menu:save');
        }},
        { label: 'Save As...', accelerator: 'Shift+Cmd+S', click: () => {
          mainWindow.webContents.send('menu:save-as');
        }},
        { type: 'separator' },
        { label: 'Close Window', accelerator: 'Cmd+W', role: 'close' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Undo', accelerator: 'Cmd+Z', role: 'undo' },
        { label: 'Redo', accelerator: 'Shift+Cmd+Z', role: 'redo' },
        { type: 'separator' },
        { label: 'Cut', accelerator: 'Cmd+X', role: 'cut' },
        { label: 'Copy', accelerator: 'Cmd+C', role: 'copy' },
        { label: 'Paste', accelerator: 'Cmd+V', role: 'paste' },
        { label: 'Select All', accelerator: 'Cmd+A', role: 'selectAll' },
        { type: 'separator' },
        { label: 'Find...', accelerator: 'Cmd+F', click: () => {
          mainWindow.webContents.send('menu:find');
        }}
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Toggle Sidebar', accelerator: 'Cmd+\\', click: () => {
          mainWindow.webContents.send('menu:toggle-sidebar');
        }},
        { label: 'Toggle Right Panel', accelerator: 'Cmd+Shift+\\', click: () => {
          mainWindow.webContents.send('menu:toggle-right-panel');
        }},
        { type: 'separator' },
        { label: 'Reload', accelerator: 'Cmd+R', role: 'reload' },
        { label: 'Force Reload', accelerator: 'Cmd+Shift+R', role: 'forceReload' },
        { label: 'Toggle Developer Tools', accelerator: 'Alt+Cmd+I', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Actual Size', accelerator: 'Cmd+0', role: 'resetZoom' },
        { label: 'Zoom In', accelerator: 'Cmd+Plus', role: 'zoomIn' },
        { label: 'Zoom Out', accelerator: 'Cmd+-', role: 'zoomOut' },
        { type: 'separator' },
        { label: 'Toggle Fullscreen', accelerator: 'Ctrl+Cmd+F', role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Agents',
      submenu: [
        { label: 'Start Competition', accelerator: 'Cmd+Shift+C', click: () => {
          mainWindow.webContents.send('menu:start-competition');
        }},
        { label: 'Stop All Agents', accelerator: 'Cmd+Shift+S', click: () => {
          mainWindow.webContents.send('menu:stop-agents');
        }},
        { type: 'separator' },
        { label: 'View Agent Logs', click: () => {
          mainWindow.webContents.send('menu:view-logs');
        }},
        { label: 'Agent Configuration...', click: () => {
          mainWindow.webContents.send('menu:agent-config');
        }}
      ]
    },
    {
      label: 'Window',
      submenu: [
        { label: 'Minimize', accelerator: 'Cmd+M', role: 'minimize' },
        { label: 'Close', accelerator: 'Cmd+W', role: 'close' },
        { type: 'separator' },
        { label: 'Bring All to Front', role: 'front' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'SpecAgent Documentation', click: () => {
          shell.openExternal('https://github.com/specagent/docs');
        }},
        { label: 'Report Issue...', click: () => {
          shell.openExternal('https://github.com/specagent/issues');
        }},
        { type: 'separator' },
        { label: 'View License', click: () => {
          mainWindow.webContents.send('menu:view-license');
        }}
      ]
    }
  ];

  // Remove the first menu item (app menu) on non-macOS platforms
  if (process.platform !== 'darwin') {
    template.shift();
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}