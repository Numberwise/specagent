import { Box, Text, Paper, Badge, Group, Stack, Collapse, UnstyledButton, Progress } from '@mantine/core';
import { IconChevronDown, IconChevronRight, IconBug, IconRefresh, IconClock } from '@tabler/icons-react';
import { useState } from 'react';
import { ProductSidebar } from './ProductSidebar';
import { TechnicalSidebar } from './TechnicalSidebar';
import classes from './Sidebar.module.css';

interface SidebarProps {
  mode: 'product' | 'technical' | 'ai';
  onNodeSelect?: (node: any) => void;
}

interface SidebarItem {
  id: string;
  title: string;
  status: 'active' | 'review' | 'completed';
  meta: string;
}

const features: SidebarItem[] = [
  {
    id: '1',
    title: 'Unified Dashboard',
    status: 'active',
    meta: '8 stories'
  },
  {
    id: '2', 
    title: 'Smart Notifications',
    status: 'review',
    meta: '5 stories'
  }
];

const currentStories: SidebarItem[] = [
  {
    id: '3',
    title: 'Project Health Widget',
    status: 'active',
    meta: '3 agents working'
  }
];

export function Sidebar({ mode, onNodeSelect }: SidebarProps) {
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [strategyOpen, setStrategyOpen] = useState(true);
  const [northStarOpen, setNorthStarOpen] = useState(true);
  const [featuresOpen, setFeaturesOpen] = useState(true);
  const [storiesOpen, setStoriesOpen] = useState(true);

  const handleNodeSelect = (node: any) => {
    setSelectedNode(node);
    setSelectedNodeId(node.id);
    if (onNodeSelect) {
      onNodeSelect(node);
    }
  };

  if (mode === 'product') {
    return <ProductSidebar onNodeSelect={handleNodeSelect} selectedNodeId={selectedNodeId} />;
  }

  if (mode === 'technical') {
    return <TechnicalSidebar onNodeSelect={handleNodeSelect} selectedNodeId={selectedNodeId} />;
  }

  // AI Orchestration Mode
  return (
    <Stack gap="xl">
      {/* Active Orchestrations Section */}
      <Box>
        <Text className={classes.sectionTitle}>Active Orchestrations</Text>
        <Stack gap="xs" mt="xs">
          {/* Project Health Widget */}
          <Paper className={classes.queueItem} p="md">
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={600}>Project Health Widget</Text>
              <Group gap={4}>
                <Badge size="xs" radius="sm" className={classes.agentBadgeClaude}>C</Badge>
                <Badge size="xs" radius="sm" className={classes.agentBadgeGPT4}>G</Badge>
                <Badge size="xs" radius="sm" className={classes.agentBadgeGemini}>Ge</Badge>
              </Group>
            </Group>
            <Progress value={75} size="xs" color="var(--app-success)" mb={4} />
            <Text size="xs" c="dimmed">Phase: Implementation (75%)</Text>
          </Paper>

          {/* Quick Actions Bar */}
          <Paper className={classes.queueItem} p="md">
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={600}>Quick Actions Bar</Text>
              <Group gap={4}>
                <Badge size="xs" radius="sm" className={classes.agentBadgeClaude}>C</Badge>
                <Badge size="xs" radius="sm" className={classes.agentBadgeGPT4}>G</Badge>
              </Group>
            </Group>
            <Progress value={30} size="xs" color="var(--app-warning)" mb={4} />
            <Text size="xs" c="dimmed">Phase: Planning (30%)</Text>
          </Paper>

          {/* Activity Feed */}
          <Paper className={classes.queueItem} p="md">
            <Group justify="space-between" mb="xs">
              <Text size="sm" fw={600}>Activity Feed</Text>
              <Group gap={4}>
                <Badge size="xs" radius="sm" className={classes.agentBadgeGemini}>Ge</Badge>
              </Group>
            </Group>
            <Progress value={100} size="xs" color="var(--app-success)" mb={4} />
            <Text size="xs" c="dimmed">Phase: Review (100%)</Text>
          </Paper>
        </Stack>
      </Box>

      {/* Agent Performance Section */}
      <Box>
        <Text className={classes.sectionTitle}>Agent Performance</Text>
        <Paper className={classes.performanceCard} p="md">
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm">Claude</Text>
              <Text size="sm" fw={600}>8 wins</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">GPT-4</Text>
              <Text size="sm" fw={600}>6 wins</Text>
            </Group>
            <Group justify="space-between">
              <Text size="sm">Gemini</Text>
              <Text size="sm" fw={600}>4 wins</Text>
            </Group>
          </Stack>
        </Paper>
      </Box>
    </Stack>
  );
}