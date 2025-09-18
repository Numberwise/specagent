import * as pty from 'node-pty';
import { ALLOWED_CMDS } from '../security/allowlist.js';
import { EventEmitter } from 'events';

interface Terminal {
  pty: pty.IPty;
  id: string;
}

class TerminalManager extends EventEmitter {
  private terminals = new Map<string, Terminal>();

  create(id: string, command: keyof typeof ALLOWED_CMDS, args: string[] = []): void {
    if (this.terminals.has(id)) {
      throw new Error(`Terminal ${id} already exists`);
    }

    const cmdPath = ALLOWED_CMDS[command];
    if (typeof cmdPath !== 'string' && command !== 'shell') {
      throw new Error(`Command ${command} not allowed`);
    }

    const shell =
      command === 'shell'
        ? process.platform === 'win32'
          ? 'powershell.exe'
          : '/bin/bash'
        : (cmdPath as string);

    const term = pty.spawn(shell, args, {
      name: 'xterm-color',
      cols: 80,
      rows: 30,
      cwd: process.env.HOME,
      env: process.env
    });

    term.onData((data) => {
      this.emit('data', id, data);
    });

    term.onExit(({ exitCode, signal }) => {
      this.emit('exit', id, exitCode, signal);
      this.terminals.delete(id);
    });

    this.terminals.set(id, { pty: term, id });
  }

  write(id: string, data: string): void {
    const terminal = this.terminals.get(id);
    if (!terminal) {
      throw new Error(`Terminal ${id} not found`);
    }
    terminal.pty.write(data);
  }

  resize(id: string, cols: number, rows: number): void {
    const terminal = this.terminals.get(id);
    if (!terminal) {
      throw new Error(`Terminal ${id} not found`);
    }
    terminal.pty.resize(cols, rows);
  }

  kill(id: string): void {
    const terminal = this.terminals.get(id);
    if (terminal) {
      terminal.pty.kill();
      this.terminals.delete(id);
    }
  }

  killAll(): void {
    this.terminals.forEach((term) => term.pty.kill());
    this.terminals.clear();
  }
}

export const terminalManager = new TerminalManager();
