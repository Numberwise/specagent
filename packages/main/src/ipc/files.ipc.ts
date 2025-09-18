import { ipcMain } from 'electron';
import { readdir, readFile, stat } from 'fs/promises';
import path from 'node:path';
import { z } from 'zod';
import * as chokidar from 'chokidar';

const ListFilesSchema = z.object({
  dirPath: z.string()
});

const ReadFileSchema = z.object({
  filePath: z.string()
});

const WatchDirSchema = z.object({
  dirPath: z.string()
});

export function registerFilesIpc() {
  ipcMain.handle('files:list', async (_, args) => {
    const { dirPath } = ListFilesSchema.parse(args);

    try {
      const items = await readdir(dirPath, { withFileTypes: true });
      return items.map((item) => ({
        name: item.name,
        path: path.join(dirPath, item.name),
        isDirectory: item.isDirectory(),
        isFile: item.isFile()
      }));
    } catch (error) {
      console.error('List files error:', error);
      throw error;
    }
  });

  ipcMain.handle('files:read', async (_, args) => {
    const { filePath } = ReadFileSchema.parse(args);

    try {
      const content = await readFile(filePath, 'utf-8');
      const stats = await stat(filePath);
      return {
        content,
        size: stats.size,
        modifiedAt: stats.mtime
      };
    } catch (error) {
      console.error('Read file error:', error);
      throw error;
    }
  });

  ipcMain.handle('files:watch:start', async (event, args) => {
    const { dirPath } = WatchDirSchema.parse(args);

    const watcher = chokidar.watch(dirPath, {
      ignored: /(^|[\/\\])\../,
      persistent: true
    });

    watcher.on('change', (filePath: string) => {
      event.sender.send('files:changed', { filePath, event: 'change' });
    });

    watcher.on('add', (filePath: string) => {
      event.sender.send('files:changed', { filePath, event: 'add' });
    });

    watcher.on('unlink', (filePath: string) => {
      event.sender.send('files:changed', { filePath, event: 'unlink' });
    });

    // Store watcher reference for cleanup
    (event.sender as any).__watcher = watcher;

    return { watching: true };
  });

  ipcMain.handle('files:watch:stop', async (event) => {
    const watcher = (event.sender as any).__watcher;
    if (watcher) {
      await watcher.close();
      delete (event.sender as any).__watcher;
    }
    return { watching: false };
  });
}
