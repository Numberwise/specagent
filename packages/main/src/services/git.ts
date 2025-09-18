import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function getBranches(repoPath: string): Promise<string[]> {
  try {
    const { stdout } = await execAsync('git branch -a', { cwd: repoPath });
    return stdout
      .split('\n')
      .map((b) => b.trim())
      .filter((b) => b.length > 0)
      .map((b) => b.replace(/^\* /, ''));
  } catch (error) {
    console.error('Git branches error:', error);
    return [];
  }
}

export async function getStatus(repoPath: string): Promise<string> {
  try {
    const { stdout } = await execAsync('git status --porcelain', { cwd: repoPath });
    return stdout;
  } catch (error) {
    console.error('Git status error:', error);
    return '';
  }
}

export async function getDiff(repoPath: string, staged = false): Promise<string> {
  try {
    const cmd = staged ? 'git diff --cached' : 'git diff';
    const { stdout } = await execAsync(cmd, { cwd: repoPath });
    return stdout;
  } catch (error) {
    console.error('Git diff error:', error);
    return '';
  }
}
