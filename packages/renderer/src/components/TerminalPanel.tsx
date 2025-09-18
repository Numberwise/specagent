import { useEffect, useRef, useState } from 'react';
import { Box, Text, Button, Group, Select } from '@mantine/core';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebLinksAddon } from 'xterm-addon-web-links';
import 'xterm/css/xterm.css';
import { ALLOWED_COMMANDS, type AllowedCommand } from '@specagent/shared';

export function TerminalPanel() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [terminalId, setTerminalId] = useState<string | null>(null);
  const [command, setCommand] = useState<AllowedCommand>('shell');

  useEffect(() => {
    if (terminalRef.current && !xtermRef.current) {
      const term = new Terminal({
        theme: {
          background: '#1a1b26',
          foreground: '#a9b1d6',
          cursor: '#c0caf5',
          black: '#15161e',
          red: '#f7768e',
          green: '#9ece6a',
          yellow: '#e0af68',
          blue: '#7aa2f7',
          magenta: '#bb9af7',
          cyan: '#7dcfff',
          white: '#a9b1d6',
          brightBlack: '#414868',
          brightRed: '#f7768e',
          brightGreen: '#9ece6a',
          brightYellow: '#e0af68',
          brightBlue: '#7aa2f7',
          brightMagenta: '#bb9af7',
          brightCyan: '#7dcfff',
          brightWhite: '#c0caf5'
        }
      });

      const fitAddon = new FitAddon();
      const webLinksAddon = new WebLinksAddon();

      term.loadAddon(fitAddon);
      term.loadAddon(webLinksAddon);
      term.open(terminalRef.current);

      fitAddon.fit();
      fitAddonRef.current = fitAddon;
      xtermRef.current = term;

      // Handle window resize
      const handleResize = () => fitAddon.fit();
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        term.dispose();
      };
    }
  }, []);

  useEffect(() => {
    if (terminalId && xtermRef.current) {
      const term = xtermRef.current;

      // Set up data handler
      const unsubscribeData = window.api.terminal.onData(({ id, data }) => {
        if (id === terminalId) {
          term.write(data);
        }
      });

      // Set up exit handler
      const unsubscribeExit = window.api.terminal.onExit(({ id, exitCode }) => {
        if (id === terminalId) {
          term.write(`\r\nProcess exited with code ${exitCode}\r\n`);
          setTerminalId(null);
        }
      });

      // Set up input handler
      const disposable = term.onData((data) => {
        window.api.terminal.write({ id: terminalId, data });
      });

      return () => {
        unsubscribeData();
        unsubscribeExit();
        disposable.dispose();
      };
    }
  }, [terminalId]);

  async function startTerminal() {
    if (terminalId) return;

    const id = `term-${Date.now()}`;
    try {
      await window.api.terminal.create({ id, command });
      setTerminalId(id);

      // Resize terminal to fit
      if (fitAddonRef.current && xtermRef.current) {
        const { cols, rows } = fitAddonRef.current.proposeDimensions() || { cols: 80, rows: 24 };
        await window.api.terminal.resize({ id, cols, rows });
      }
    } catch (error) {
      console.error('Failed to create terminal:', error);
    }
  }

  async function killTerminal() {
    if (terminalId) {
      await window.api.terminal.kill({ id: terminalId });
      setTerminalId(null);
      xtermRef.current?.clear();
    }
  }

  return (
    <Box>
      <Group gap="xs" mb="xs">
        <Select
          size="xs"
          value={command}
          onChange={(val) => setCommand(val as AllowedCommand)}
          data={ALLOWED_COMMANDS.map((cmd) => ({ value: cmd, label: cmd }))}
          style={{ flex: 1 }}
        />
        <Button size="xs" onClick={startTerminal} disabled={!!terminalId}>
          Start
        </Button>
        <Button size="xs" color="red" onClick={killTerminal} disabled={!terminalId}>
          Kill
        </Button>
      </Group>
      <Box
        ref={terminalRef}
        style={{
          height: 200,
          backgroundColor: '#1a1b26',
          borderRadius: 4,
          overflow: 'hidden'
        }}
      />
    </Box>
  );
}
