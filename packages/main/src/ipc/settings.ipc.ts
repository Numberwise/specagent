import { ipcMain } from 'electron';
import { z } from 'zod';
import { getSettings, setSetting } from '../services/settings.js';

const SettingsUpdateSchema = z
  .object({
    theme: z.enum(['light', 'dark']).optional(),
    lastRepoPath: z.string().optional(),
    windowBounds: z
      .object({
        x: z.number(),
        y: z.number(),
        width: z.number(),
        height: z.number()
      })
      .optional()
  })
  .partial();

export function registerSettingsIpc() {
  ipcMain.handle('settings:get', async () => {
    return getSettings();
  });

  ipcMain.handle('settings:set', async (_, args) => {
    const updates = SettingsUpdateSchema.parse(args);

    Object.entries(updates).forEach(([key, value]) => {
      setSetting(key as any, value);
    });

    return getSettings();
  });
}
