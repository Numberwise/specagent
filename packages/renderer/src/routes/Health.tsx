import { Box, Card, Grid, Text, Group, Badge, Stack, Progress, Table } from '@mantine/core';
import { IconBug, IconRefresh, IconClock, IconAlertTriangle } from '@tabler/icons-react';
import { useSelectedNode } from '../contexts/SelectedNodeContext';
import classes from './Health.module.css';

export function Health() {
  const { selectedNode } = useSelectedNode();

  if (selectedNode) {
    return (
      <Box className={classes.container}>
        <Card>
          <Text className={classes.cardTitle}>
            Technical Health - {selectedNode.name}
          </Text>
          <Stack gap="md" mt="md">
            <Box>
              <Group justify="space-between" mb="xs">
                <Group gap="xs">
                  <IconBug size={16} />
                  <Text size="sm" fw={600}>Active Bugs</Text>
                </Group>
                <Badge color="red">3</Badge>
              </Group>
              <Stack gap="xs">
                <Box className={classes.issueItem}>
                  <Text size="sm">Memory leak in data processing pipeline</Text>
                  <Badge size="xs" color="red">High</Badge>
                </Box>
                <Box className={classes.issueItem}>
                  <Text size="sm">Race condition in state updates</Text>
                  <Badge size="xs" color="orange">Medium</Badge>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </Card>
      </Box>
    );
  }

  return (
    <Stack gap="md" className={classes.container}>
      <Card>
        <Text className={classes.cardTitle}>
          System Health Overview
          <Text span size="sm" c="dimmed" fw={400} ml="sm">
            Current technical debt and maintenance status
          </Text>
        </Text>

        <Grid mt="xl">
          <Grid.Col span={3}>
            <Card className={classes.metricCard}>
              <Box className={`${classes.metricIcon} ${classes.danger}`}>
                <IconBug size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Active Bugs</Text>
              <Text size="xl" fw={700} ta="center">24</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.metricCard}>
              <Box className={`${classes.metricIcon} ${classes.warning}`}>
                <IconRefresh size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Refactors</Text>
              <Text size="xl" fw={700} ta="center">12</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.metricCard}>
              <Box className={`${classes.metricIcon} ${classes.info}`}>
                <IconClock size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Tech Debt</Text>
              <Text size="xl" fw={700} ta="center">156h</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.metricCard}>
              <Box className={`${classes.metricIcon} ${classes.success}`}>
                <IconAlertTriangle size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Health Score</Text>
              <Text size="xl" fw={700} ta="center">68%</Text>
            </Card>
          </Grid.Col>
        </Grid>
      </Card>

      <Card>
        <Text className={classes.cardTitle}>Critical Issues</Text>
        <Table mt="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Issue</Table.Th>
              <Table.Th>Type</Table.Th>
              <Table.Th>Severity</Table.Th>
              <Table.Th>Component</Table.Th>
              <Table.Th>Age</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td>Memory leak in real-time updates</Table.Td>
              <Table.Td><Badge size="sm" variant="light">Bug</Badge></Table.Td>
              <Table.Td><Badge size="sm" color="red">Critical</Badge></Table.Td>
              <Table.Td>WebSocket Handler</Table.Td>
              <Table.Td>3 days</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td>Inefficient database queries</Table.Td>
              <Table.Td><Badge size="sm" variant="light" color="blue">Performance</Badge></Table.Td>
              <Table.Td><Badge size="sm" color="orange">High</Badge></Table.Td>
              <Table.Td>Data Layer</Table.Td>
              <Table.Td>1 week</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td>Deprecated API usage</Table.Td>
              <Table.Td><Badge size="sm" variant="light" color="grape">Refactor</Badge></Table.Td>
              <Table.Td><Badge size="sm" color="yellow">Medium</Badge></Table.Td>
              <Table.Td>Auth Service</Table.Td>
              <Table.Td>2 weeks</Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Card>

      <Card>
        <Text className={classes.cardTitle}>Technical Debt by Component</Text>
        <Stack gap="sm" mt="md">
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Frontend</Text>
              <Text size="sm" fw={600}>32h</Text>
            </Group>
            <Progress value={32} color="blue" size="sm" />
          </Box>
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Backend API</Text>
              <Text size="sm" fw={600}>48h</Text>
            </Group>
            <Progress value={48} color="blue" size="sm" />
          </Box>
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Database</Text>
              <Text size="sm" fw={600}>24h</Text>
            </Group>
            <Progress value={24} color="blue" size="sm" />
          </Box>
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Infrastructure</Text>
              <Text size="sm" fw={600}>52h</Text>
            </Group>
            <Progress value={52} color="blue" size="sm" />
          </Box>
        </Stack>
      </Card>
    </Stack>
  );
}