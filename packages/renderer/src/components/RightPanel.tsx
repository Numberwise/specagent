import { Box, Text, Paper, Group, Button, Stack, Badge, Select, Progress, Avatar, Divider, ScrollArea, ActionIcon } from '@mantine/core';
import { IconGitBranch, IconUsers, IconChecklist, IconAlertCircle, IconCircleCheck, IconClock, IconGitMerge, IconRefresh, IconEye, IconBug, IconActivity, IconHistory, IconChevronUp, IconChevronDown } from '@tabler/icons-react';
import { useState } from 'react';
import { useSelectedNode } from '../contexts/SelectedNodeContext';
import classes from './RightPanel.module.css';

interface RightPanelProps {
  mode?: 'product' | 'technical' | 'ai';
}

const teamMembers = [
  { id: 1, name: 'Alex Chen', role: 'Product Manager', avatar: 'AC', color: 'blue' },
  { id: 2, name: 'Sarah Johnson', role: 'Tech Lead', avatar: 'SJ', color: 'green' },
  { id: 3, name: 'Mike Wilson', role: 'Designer', avatar: 'MW', color: 'purple' },
  { id: 4, name: 'Emma Davis', role: 'QA Lead', avatar: 'ED', color: 'orange' }
];

const statusOptions = [
  { value: 'draft', label: 'Draft', color: 'gray' },
  { value: 'in_review', label: 'In Review', color: 'yellow' },
  { value: 'approved', label: 'Approved', color: 'green' },
  { value: 'in_progress', label: 'In Progress', color: 'blue' },
  { value: 'completed', label: 'Completed', color: 'green' },
  { value: 'blocked', label: 'Blocked', color: 'red' }
];

export function RightPanel({ mode = 'product' }: RightPanelProps) {
  const { selectedNode } = useSelectedNode();
  const [status, setStatus] = useState('in_progress');
  const [owner, setOwner] = useState('1');
  const [propertiesCollapsed, setPropertiesCollapsed] = useState(false);
  const [metricsCollapsed, setMetricsCollapsed] = useState(false);

  if (mode === 'technical') {
    // Technical health mode
    return (
      <Box className={classes.container}>
        {/* Metrics Section */}
        <Box className={`${classes.propertiesSection} ${metricsCollapsed ? classes.collapsed : ''}`}>
          <Box className={classes.sectionHeader} onClick={() => setMetricsCollapsed(!metricsCollapsed)} style={{ cursor: 'pointer' }}>
            <Group justify="space-between">
              <Text className={classes.sectionTitle}>ISSUE METRICS</Text>
              <ActionIcon size="sm" variant="subtle">
                {metricsCollapsed ? <IconChevronDown size={14} /> : <IconChevronUp size={14} />}
              </ActionIcon>
            </Group>
          </Box>
          {!metricsCollapsed && (
            <Box className={classes.propertiesContent}>
              <Stack gap="md">
                <Paper className={classes.statItem} p="sm">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <IconBug size={18} color="var(--app-danger)" />
                      <Text size="sm" c="dimmed">Critical Bugs</Text>
                    </Group>
                    <Text size="lg" fw={700} c="red">3</Text>
                  </Group>
                </Paper>
                <Paper className={classes.statItem} p="sm">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <IconActivity size={18} color="var(--app-warning)" />
                      <Text size="sm" c="dimmed">Performance Issues</Text>
                    </Group>
                    <Text size="lg" fw={700} c="orange">7</Text>
                  </Group>
                </Paper>
                <Paper className={classes.statItem} p="sm">
                  <Group justify="space-between">
                    <Group gap="xs">
                      <IconClock size={18} color="var(--app-info)" />
                      <Text size="sm" c="dimmed">Tech Debt Hours</Text>
                    </Group>
                    <Text size="lg" fw={700}>156h</Text>
                  </Group>
                </Paper>
                
                <Divider />
                
                {/* Resolution Time */}
                <Box>
                  <Text className={classes.propertyLabel}>RESOLUTION TIME</Text>
                  <Stack gap="sm" mt="xs">
                    <Box>
                      <Group justify="space-between" mb={4}>
                        <Text size="sm">Avg Bug Fix Time</Text>
                        <Text size="sm" fw={600}>2.3d</Text>
                      </Group>
                      <Progress value={75} color="green" size="sm" />
                    </Box>
                    <Box>
                      <Group justify="space-between" mb={4}>
                        <Text size="sm">Avg Refactor Time</Text>
                        <Text size="sm" fw={600}>5.1d</Text>
                      </Group>
                      <Progress value={45} color="yellow" size="sm" />
                    </Box>
                  </Stack>
                </Box>
                
                <Divider />
                
                {/* Actions */}
                <Stack gap="xs">
                  <Button
                    fullWidth
                    color="red"
                    leftSection={<IconBug size={18} />}
                  >
                    Report New Bug
                  </Button>
                  <Button
                    fullWidth
                    variant="light"
                    leftSection={<IconRefresh size={18} />}
                  >
                    Start Refactor
                  </Button>
                </Stack>
              </Stack>
            </Box>
          )}
        </Box>
        
        {/* Chat Section */}
        <Box className={classes.chatSection}>
          <Box className={classes.sectionHeader}>
            <Text className={classes.sectionTitle}>PROJECT CHAT</Text>
          </Box>
          <ScrollArea className={classes.chatContent}>
            <Stack gap="md">
              <Box className={classes.chatMessage}>
                <Group align="flex-start" gap="sm">
                  <Avatar size="sm" color="blue" radius="xl">AI</Avatar>
                  <Box style={{ flex: 1 }}>
                    <Text size="xs" c="dimmed" mb={4}>Conductor AI • now</Text>
                    <Paper className={classes.chatBubble} p="xs">
                      <Group gap="xs">
                        <IconBug size={16} color="var(--app-danger)" />
                        <Text size="sm">Critical memory leak detected. Can auto-fix with 95% confidence.</Text>
                      </Group>
                    </Paper>
                  </Box>
                </Group>
              </Box>
              <Box className={classes.chatMessage}>
                <Group align="flex-start" gap="sm">
                  <Avatar size="sm" color="orange">TL</Avatar>
                  <Box style={{ flex: 1 }}>
                    <Text size="xs" c="dimmed" mb={4}>Tech Lead • 1h ago</Text>
                    <Paper className={classes.chatBubble} p="xs">
                      <Text size="sm">Please prioritize the memory leak. It's affecting production users.</Text>
                    </Paper>
                  </Box>
                </Group>
              </Box>
            </Stack>
          </ScrollArea>
        </Box>
      </Box>
    );
  }

  if (mode === 'ai') {
    // AI orchestration mode
    const branches = [
      { name: 'main', color: '#7d8590', icon: '🔵' },
      { name: 'feat/health-claude', color: '#8b4513', icon: '🟠' },
      { name: 'feat/health-gpt4', color: '#228b22', icon: '🟢' },
      { name: 'feat/health-gemini', color: '#9370db', icon: '🟣' }
    ];

    return (
      <Stack gap="xl">
        {/* Orchestration Status */}
        <Box>
          <Text className={classes.panelTitle}>Orchestration Status</Text>
          <Stack gap="xs" mt="md">
            <Paper className={classes.statItem} p="sm">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Active Agents</Text>
                <Text size="lg" fw={700}>3</Text>
              </Group>
            </Paper>
            <Paper className={classes.statItem} p="sm">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Stories in Pipeline</Text>
                <Text size="lg" fw={700}>7</Text>
              </Group>
            </Paper>
            <Paper className={classes.statItem} p="sm">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">Avg Competition Time</Text>
                <Text size="lg" fw={700}>4.2h</Text>
              </Group>
            </Paper>
          </Stack>
        </Box>

        <Divider />

        {/* Git Branches */}
        <Box>
          <Text className={classes.panelTitle}>Git Branches</Text>
          <Stack gap="xs" mt="md">
            {branches.map((branch) => (
              <Paper key={branch.name} className={classes.branchItem} p="sm">
                <Group gap="xs">
                  <Text size="sm">{branch.icon}</Text>
                  <Text size="sm" style={{ flex: 1 }}>{branch.name}</Text>
                </Group>
              </Paper>
            ))}
          </Stack>
        </Box>

        <Divider />

        {/* Actions */}
        <Box>
          <Text className={classes.panelTitle}>Actions</Text>
          <Stack gap="xs" mt="md">
            <Button
              fullWidth
              color="green"
              leftSection={<IconGitMerge size={18} />}
            >
              Merge Winner
            </Button>
            <Button
              fullWidth
              variant="light"
              leftSection={<IconRefresh size={18} />}
            >
              Re-run Competition
            </Button>
            <Button
              fullWidth
              variant="subtle"
              leftSection={<IconEye size={18} />}
            >
              View Diffs
            </Button>
          </Stack>
        </Box>
      </Stack>
    );
  }

  // Product planning mode - show properties and chat
  return (
    <Box className={classes.container}>
      {/* Properties Section */}
      <Box className={`${classes.propertiesSection} ${propertiesCollapsed ? classes.collapsed : ''}`}>
        <Box className={classes.sectionHeader} onClick={() => setPropertiesCollapsed(!propertiesCollapsed)} style={{ cursor: 'pointer' }}>
          <Group justify="space-between">
            <Text className={classes.sectionTitle}>PROPERTIES</Text>
            <ActionIcon size="sm" variant="subtle">
              {propertiesCollapsed ? <IconChevronDown size={14} /> : <IconChevronUp size={14} />}
            </ActionIcon>
          </Group>
        </Box>
        {!propertiesCollapsed && (
          <Box className={classes.propertiesContent}>
            <Box className={classes.propertyItem}>
              <Text className={classes.propertyLabel}>STATUS</Text>
              <Text size="sm" className={classes.propertyValue}>{selectedNode ? 'In Progress' : 'Not Selected'}</Text>
            </Box>
            <Box className={classes.propertyItem}>
              <Text className={classes.propertyLabel}>OWNER</Text>
              <Text size="sm" className={classes.propertyValue}>@sarah.chen</Text>
            </Box>
            <Box className={classes.propertyItem}>
              <Text className={classes.propertyLabel}>SPRINT</Text>
              <Text size="sm" className={classes.propertyValue}>Sprint 14</Text>
            </Box>
            <Box className={classes.propertyItem}>
              <Text className={classes.propertyLabel}>ALIGNMENT</Text>
              <Text size="sm" className={classes.propertyValue}>{selectedNode?.alignment ? `${selectedNode.alignment}%` : '94%'}</Text>
            </Box>
          </Box>
        )}
      </Box>

      {/* Chat Section */}
      <Box className={classes.chatSection}>
        <Box className={classes.sectionHeader}>
          <Text className={classes.sectionTitle}>PROJECT CHAT</Text>
        </Box>
        <ScrollArea className={classes.chatContent}>
          <Stack gap="md">
            <Box className={classes.chatMessage}>
              <Group align="flex-start" gap="sm">
                <Avatar size="sm" color="blue" radius="xl">AI</Avatar>
                <Box style={{ flex: 1 }}>
                  <Text size="xs" c="dimmed" mb={4}>Conductor AI • now</Text>
                  <Paper className={classes.chatBubble} p="xs">
                    <Group gap="xs">
                      <IconAlertCircle size={16} color="var(--app-warning)" />
                      <Text size="sm">N+1 query issue blocking this story. Can generate fix.</Text>
                    </Group>
                  </Paper>
                </Box>
              </Group>
            </Box>
            <Box className={classes.chatMessage}>
              <Group align="flex-start" gap="sm">
                <Avatar size="sm" color="green">SC</Avatar>
                <Box style={{ flex: 1 }}>
                  <Text size="xs" c="dimmed" mb={4}>Sarah Chen • 2h ago</Text>
                  <Paper className={classes.chatBubble} p="xs">
                    <Text size="sm">Let's prioritize the health widget. Critical for Q1.</Text>
                  </Paper>
                </Box>
              </Group>
            </Box>
          </Stack>
        </ScrollArea>
      </Box>
    </Box>
  );
}