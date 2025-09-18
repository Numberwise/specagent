import { ipcMain } from 'electron';
import { z } from 'zod';
import { getBranches, getStatus, getDiff } from '../services/git.js';

const RepoPathSchema = z.object({
  repoPath: z.string()
});

const DiffSchema = z.object({
  repoPath: z.string(),
  staged: z.boolean().optional()
});

export function registerGitIpc() {
  ipcMain.handle('git:branches', async (_, args) => {
    const { repoPath } = RepoPathSchema.parse(args);
    return await getBranches(repoPath);
  });

  ipcMain.handle('git:status', async (_, args) => {
    const { repoPath } = RepoPathSchema.parse(args);
    return await getStatus(repoPath);
  });

  ipcMain.handle('git:diff', async (_, args) => {
    const { repoPath, staged } = DiffSchema.parse(args);
    return await getDiff(repoPath, staged);
  });
}
