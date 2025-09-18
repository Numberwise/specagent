import React from 'react';
import { Menu, ActionIcon, Group, Text } from '@mantine/core';
import { 
  IconSettings, 
  IconReload, 
  IconTerminal2, 
  IconFileText,
  IconDashboard,
  IconChevronUp
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  const handleRestartEnvironment = async () => {
    // TODO: Implement restart functionality
    console.log('Restarting environment...');
    if (window.api?.environment?.restart) {
      await window.api.environment.restart();
    }
  };

  const handleOpenTerminal = async () => {
    // TODO: Implement terminal opening
    console.log('Opening terminal...');
    if (window.api?.terminal?.create) {
      await window.api.terminal.create({ 
        cwd: process.cwd(),
        shell: process.platform === 'win32' ? 'powershell.exe' : '/bin/bash'
      });
    }
  };

  const handleViewLogs = () => {
    // TODO: Navigate to logs view or open logs modal
    console.log('Viewing logs...');
  };

  const handleOpenDashboard = () => {
    // Navigate to environment dashboard (future route)
    navigate('/environment');
  };

  return (
    <Menu position="top-end" width={200}>
      <Menu.Target>
        <ActionIcon variant="subtle" size="sm">
          <IconChevronUp size={14} />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>Quick Actions</Menu.Label>
        
        <Menu.Item
          leftSection={<IconReload size={14} />}
          onClick={handleRestartEnvironment}
        >
          Restart Environment
        </Menu.Item>
        
        <Menu.Item
          leftSection={<IconTerminal2 size={14} />}
          onClick={handleOpenTerminal}
        >
          Open Terminal
        </Menu.Item>
        
        <Menu.Item
          leftSection={<IconFileText size={14} />}
          onClick={handleViewLogs}
        >
          View Logs
        </Menu.Item>
        
        <Menu.Divider />
        
        <Menu.Item
          leftSection={<IconDashboard size={14} />}
          onClick={handleOpenDashboard}
          disabled
        >
          Environment Dashboard
          <Text size="xs" c="dimmed">Coming soon</Text>
        </Menu.Item>
        
        <Menu.Item
          leftSection={<IconSettings size={14} />}
          onClick={() => navigate('/settings')}
        >
          Settings
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};