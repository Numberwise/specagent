import React from 'react';
import { Group, Text, Badge, Tooltip, Box, ActionIcon } from '@mantine/core';
import { IconServer, IconExternalLink } from '@tabler/icons-react';

interface RunningService {
  port: number;
  name: string;
  url: string;
  status?: 'running' | 'starting' | 'error';
}

interface PortMonitorProps {
  ports: RunningService[];
}

export const PortMonitor: React.FC<PortMonitorProps> = ({ ports }) => {
  if (ports.length === 0) {
    return (
      <Group gap="xs">
        <IconServer size={14} style={{ color: 'var(--app-text-secondary)' }} />
        <Text size="xs" c="dimmed">No services running</Text>
      </Group>
    );
  }

  const openService = (url: string) => {
    window.open(url, '_blank');
  };

  const tooltipContent = (
    <Box>
      <Text size="xs" fw={600} mb={4}>Running Services</Text>
      {ports.map(service => (
        <Group key={service.port} gap="xs" justify="space-between" mb={2}>
          <Group gap="xs">
            <Badge 
              size="xs" 
              variant="dot" 
              color={service.status === 'error' ? 'red' : 'green'}
            >
              {service.port}
            </Badge>
            <Text size="xs">{service.name}</Text>
          </Group>
          <ActionIcon 
            size="xs" 
            variant="subtle"
            onClick={(e) => {
              e.stopPropagation();
              openService(service.url);
            }}
          >
            <IconExternalLink size={12} />
          </ActionIcon>
        </Group>
      ))}
    </Box>
  );

  const summary = ports.length === 1 
    ? `1 service on port ${ports[0].port}`
    : `${ports.length} services on ports ${ports.map(p => p.port).join(', ')}`;

  return (
    <Tooltip label={tooltipContent} position="top">
      <Group gap="xs" style={{ cursor: 'pointer' }}>
        <IconServer size={14} style={{ color: 'var(--app-accent)' }} />
        <Text size="xs" c="dimmed">
          {summary}
        </Text>
      </Group>
    </Tooltip>
  );
};