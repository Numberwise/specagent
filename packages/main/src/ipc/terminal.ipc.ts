import { ipcMain } from 'electron';
import { z } from 'zod';
import { terminalManager } from '../services/terminal.js';
import { ALLOWED_CMDS } from '../security/allowlist.js';

const CreateTerminalSchema = z.object({
  id: z.string(),
  command: z.enum(['shell', 'claude', 'codex', 'gemini']),
  args: z.array(z.string()).optional()
});

const TerminalDataSchema = z.object({
  id: z.string(),
  data: z.string()
});

const ResizeTerminalSchema = z.object({
  id: z.string(),
  cols: z.number(),
  rows: z.number()
});

const KillTerminalSchema = z.object({
  id: z.string()
});

export function registerTerminalIpc() {
  ipcMain.handle('terminal:create', async (event, args) => {
    const { id, command, args: cmdArgs = [] } = CreateTerminalSchema.parse(args);

    try {
      terminalManager.create(id, command, cmdArgs);

      // Set up event forwarding
      terminalManager.on('data', (termId, data) => {
        if (termId === id) {
          event.sender.send('terminal:data', { id, data });
        }
      });

      terminalManager.on('exit', (termId, exitCode, signal) => {
        if (termId === id) {
          event.sender.send('terminal:exit', { id, exitCode, signal });
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Terminal create error:', error);
      throw error;
    }
  });

  ipcMain.handle('terminal:write', async (_, args) => {
    const { id, data } = TerminalDataSchema.parse(args);
    terminalManager.write(id, data);
    return { success: true };
  });

  ipcMain.handle('terminal:resize', async (_, args) => {
    const { id, cols, rows } = ResizeTerminalSchema.parse(args);
    terminalManager.resize(id, cols, rows);
    return { success: true };
  });

  ipcMain.handle('terminal:kill', async (_, args) => {
    const { id } = KillTerminalSchema.parse(args);
    terminalManager.kill(id);
    return { success: true };
  });
}
