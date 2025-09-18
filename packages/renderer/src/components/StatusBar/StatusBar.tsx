import React from 'react';
import { Group, Box } from '@mantine/core';
import { EnvironmentStatus } from './EnvironmentStatus';
import { PortMonitor } from './PortMonitor';
import { QuickActions } from './QuickActions';
import { useEnvironmentStore } from '../../stores/environmentStore';
import styles from './StatusBar.module.css';

export const StatusBar: React.FC = () => {
  const { status, services, runningPorts } = useEnvironmentStore();

  return (
    <Box className={styles.statusBar}>
      <Group className={styles.statusBarContent} justify="space-between">
        {/* Left side - Environment Status */}
        <Group gap="md">
          <EnvironmentStatus status={status} services={services} />
          <PortMonitor ports={runningPorts} />
        </Group>

        {/* Right side - Quick Actions */}
        <QuickActions />
      </Group>
    </Box>
  );
};