import React from 'react';
import { Group, Text, Tooltip, Box } from '@mantine/core';
import { IconCircleFilled } from '@tabler/icons-react';
import styles from './StatusBar.module.css';

interface EnvironmentStatusProps {
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  services: {
    docker: boolean;
    container: boolean;
    agentApi: boolean;
    ollama: boolean;
  };
}

export const EnvironmentStatus: React.FC<EnvironmentStatusProps> = ({ status, services }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'healthy':
        return 'var(--app-success)';
      case 'warning':
        return 'var(--app-warning)';
      case 'error':
        return 'var(--app-danger)';
      default:
        return 'var(--app-text-secondary)';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'healthy':
        return 'Environment Healthy';
      case 'warning':
        return 'Environment Warning';
      case 'error':
        return 'Environment Error';
      default:
        return 'Checking Environment...';
    }
  };

  const getTooltipContent = () => {
    const serviceList = [
      { name: 'Docker', status: services.docker },
      { name: 'Container', status: services.container },
      { name: 'Agent API', status: services.agentApi },
      { name: 'Ollama', status: services.ollama }
    ];

    return (
      <Box>
        <Text size="xs" fw={600} mb={4}>Service Status</Text>
        {serviceList.map(service => (
          <Group key={service.name} gap="xs">
            <IconCircleFilled 
              size={8} 
              style={{ color: service.status ? 'var(--app-success)' : 'var(--app-danger)' }} 
            />
            <Text size="xs">
              {service.name}: {service.status ? 'Running' : 'Stopped'}
            </Text>
          </Group>
        ))}
      </Box>
    );
  };

  return (
    <Tooltip label={getTooltipContent()} position="top">
      <Group gap="xs" style={{ cursor: 'pointer' }}>
        <IconCircleFilled 
          size={10} 
          style={{ color: getStatusColor() }}
          className={status === 'unknown' ? styles.pulse : ''}
        />
        <Text size="xs" c="dimmed">
          {getStatusText()}
        </Text>
      </Group>
    </Tooltip>
  );
};