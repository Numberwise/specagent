import { Box, Card, Grid, Text, Group, Badge, Stack, Progress } from '@mantine/core';
import { IconCheck, IconAlertTriangle } from '@tabler/icons-react';
import { ProductContent } from '../components/ProductContent';
import { useSelectedNode } from '../contexts/SelectedNodeContext';
import classes from './Alignment.module.css';

export function Alignment() {
  const { selectedNode } = useSelectedNode();

  if (selectedNode) {
    return <ProductContent selectedNode={selectedNode} />;
  }
  return (
    <Stack gap="md" className={classes.container}>
      <Card>
        <Text className={classes.cardTitle}>
          Strategic Alignment Analysis
          <Text span size="sm" c="dimmed" fw={400} ml="sm">
            How this story supports our north star
          </Text>
        </Text>

        <Grid mt="xl">
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={`${classes.alignmentIcon} ${classes.success}`}>
                <IconCheck size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">North Star</Text>
              <Text size="xl" fw={700} ta="center" c="green">94%</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={`${classes.alignmentIcon} ${classes.success}`}>
                <IconCheck size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">PRD Theme</Text>
              <Text size="xl" fw={700} ta="center" c="green">91%</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={`${classes.alignmentIcon} ${classes.warning}`}>
                <IconAlertTriangle size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">Technical</Text>
              <Text size="xl" fw={700} ta="center" c="yellow">78%</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={3}>
            <Card className={classes.alignmentCard}>
              <Box className={`${classes.alignmentIcon} ${classes.success}`}>
                <IconCheck size={20} />
              </Box>
              <Text size="xs" c="dimmed" ta="center" mt="sm">User Value</Text>
              <Text size="xl" fw={700} ta="center" c="green">96%</Text>
            </Card>
          </Grid.Col>
        </Grid>

        <Box className={classes.flowDiagram} mt="xl">
          <Box className={classes.flowLevel}>
            <Box className={classes.flowBox}>
              <Text size="xs" fw={600} c="dimmed">NORTH STAR</Text>
              <Text size="sm">Eliminate context switching</Text>
            </Box>
          </Box>
          <Box className={classes.flowArrow}>↓</Box>
          
          <Box className={classes.flowLevel}>
            <Box className={classes.flowBox}>
              <Text size="xs" fw={600} c="dimmed">PRD THEME</Text>
              <Text size="sm">Unified Workspace - single pane of glass</Text>
            </Box>
          </Box>
          <Box className={classes.flowArrow}>↓</Box>
          
          <Box className={classes.flowLevel}>
            <Box className={classes.flowBox}>
              <Text size="xs" fw={600} c="dimmed">FEATURE</Text>
              <Text size="sm">Dashboard consolidates all project views</Text>
            </Box>
          </Box>
          <Box className={classes.flowArrow}>↓</Box>
          
          <Box className={classes.flowLevel}>
            <Box className={classes.flowBox}>
              <Text size="xs" fw={600} c="dimmed">STORY</Text>
              <Text size="sm">Health widget prevents diving into projects</Text>
            </Box>
          </Box>
        </Box>
      </Card>

      <Card>
        <Text className={classes.cardTitle}>Alignment Rationale</Text>
        <Stack gap="md" mt="md">
          <Box>
            <Text fw={600} size="sm">Direct Support:</Text>
            <Text size="sm" c="dimmed">
              This widget directly eliminates 3-5 context switches per session by showing project health without navigation.
            </Text>
          </Box>
          <Box>
            <Text fw={600} size="sm">Theme Alignment:</Text>
            <Text size="sm" c="dimmed">
              Centralizes critical information in the unified workspace, reducing tool sprawl.
            </Text>
          </Box>
          <Box>
            <Text fw={600} size="sm">Measurable Impact:</Text>
            <Text size="sm" c="dimmed">
              Expected 25% reduction in project page visits, directly measuring context switch reduction.
            </Text>
          </Box>
        </Stack>
      </Card>

      <Card>
        <Text className={classes.cardTitle}>Alignment Breakdown</Text>
        <Stack gap="sm" mt="md">
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">North Star Alignment</Text>
              <Text size="sm" fw={600}>94%</Text>
            </Group>
            <Progress value={94} color="green" size="sm" />
          </Box>
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Theme Coherence</Text>
              <Text size="sm" fw={600}>91%</Text>
            </Group>
            <Progress value={91} color="green" size="sm" />
          </Box>
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">Technical Feasibility</Text>
              <Text size="sm" fw={600}>78%</Text>
            </Group>
            <Progress value={78} color="yellow" size="sm" />
          </Box>
          <Box>
            <Group justify="space-between" mb={4}>
              <Text size="sm">User Impact</Text>
              <Text size="sm" fw={600}>96%</Text>
            </Group>
            <Progress value={96} color="green" size="sm" />
          </Box>
        </Stack>
      </Card>
    </Stack>
  );
}