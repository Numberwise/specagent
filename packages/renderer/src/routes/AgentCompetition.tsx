import { Box, Card, Group, Text, Badge, Stack, Tabs, Grid, Paper, Progress } from '@mantine/core';
import { useState } from 'react';
import classes from './AgentCompetition.module.css';

interface AgentMetrics {
  loadTime: string;
  memory: string;
  bundleSize: string;
  accessibility: string;
  testCoverage: string;
}

interface Agent {
  name: string;
  shortName: string;
  approach: string;
  metrics: AgentMetrics;
  isWinner?: boolean;
}

const mockAgents: Agent[] = [
  {
    name: 'Claude',
    shortName: 'C',
    approach: 'Performance-First',
    metrics: {
      loadTime: '156ms',
      memory: '45MB',
      bundleSize: '124KB',
      accessibility: 'AA',
      testCoverage: '92%'
    }
  },
  {
    name: 'GPT-4',
    shortName: 'G',
    approach: 'UX-Focused',
    metrics: {
      loadTime: '243ms',
      memory: '62MB',
      bundleSize: '186KB',
      accessibility: 'AAA',
      testCoverage: '88%'
    },
    isWinner: true
  },
  {
    name: 'Gemini',
    shortName: 'Ge',
    approach: 'ML-Enhanced',
    metrics: {
      loadTime: '312ms',
      memory: '78MB',
      bundleSize: '234KB',
      accessibility: 'AA',
      testCoverage: '85%'
    }
  }
];

export function AgentCompetition() {
  const [activeTab, setActiveTab] = useState<string | null>('competition');

  const getAgentColorClass = (name: string) => {
    switch (name.toLowerCase()) {
      case 'claude':
        return classes.agentClaude;
      case 'gpt-4':
        return classes.agentGPT4;
      case 'gemini':
        return classes.agentGemini;
      default:
        return '';
    }
  };

  return (
    <Box className={classes.container}>
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="competition">Competition</Tabs.Tab>
          <Tabs.Tab value="synthesis">Synthesis</Tabs.Tab>
          <Tabs.Tab value="performance">Performance</Tabs.Tab>
          <Tabs.Tab value="assignment">Assignment</Tabs.Tab>
        </Tabs.List>

        <Box mt="lg">
          <Tabs.Panel value="competition">
            <Card shadow="xs" padding="lg" mb="lg">
              <Text size="lg" fw={600} mb="lg">
                Agent Implementations - Project Health Widget
              </Text>
              
              <Grid>
                {mockAgents.map((agent) => (
                  <Grid.Col key={agent.name} span={4}>
                    <Paper 
                      className={`${classes.agentCard} ${agent.isWinner ? classes.winner : ''}`}
                      p="md"
                    >
                      <Group mb="md">
                        <Box className={`${classes.agentAvatar} ${getAgentColorClass(agent.name)}`}>
                          {agent.shortName}
                        </Box>
                        <Box>
                          <Text size="sm" fw={600}>{agent.name}</Text>
                          <Text size="xs" c="dimmed">{agent.approach}</Text>
                        </Box>
                      </Group>

                      <Stack gap="xs">
                        {Object.entries(agent.metrics).map(([key, value]) => (
                          <Group key={key} justify="space-between">
                            <Text size="xs" c="dimmed">
                              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </Text>
                            <Text 
                              size="xs" 
                              fw={600}
                              className={key === 'loadTime' && value === '156ms' ? classes.successText : 
                                        key === 'accessibility' && value === 'AAA' ? classes.successText : ''}
                            >
                              {value}
                            </Text>
                          </Group>
                        ))}
                      </Stack>
                    </Paper>
                  </Grid.Col>
                ))}
              </Grid>
            </Card>

            <Card shadow="xs" padding="lg">
              <Text size="lg" fw={600} mb="md">
                Synthesis Recommendation
              </Text>
              
              <Paper className={classes.synthesisBox} p="md">
                <Stack gap="sm">
                  <Box>
                    <Text size="sm" fw={600}>Primary Implementation:</Text>
                    <Text size="sm" c="dimmed">GPT-4 (Best UX & Accessibility)</Text>
                  </Box>
                  <Box>
                    <Text size="sm" fw={600}>Performance Optimization:</Text>
                    <Text size="sm" c="dimmed">Claude's caching strategy</Text>
                  </Box>
                  <Box>
                    <Text size="sm" fw={600}>Intelligence Layer:</Text>
                    <Text size="sm" c="dimmed">Gemini's predictive algorithms</Text>
                  </Box>
                </Stack>
              </Paper>
            </Card>
          </Tabs.Panel>

          <Tabs.Panel value="synthesis">
            <Card shadow="xs" padding="lg">
              <Text size="lg" fw={600} mb="md">
                Implementation Synthesis
              </Text>
              
              <Stack gap="md">
                <Paper className={classes.synthesisItem} p="md">
                  <Group justify="space-between" mb="xs">
                    <Text fw={500}>Component Architecture</Text>
                    <Badge color="green" size="sm">GPT-4</Badge>
                  </Group>
                  <Text size="sm" c="dimmed">
                    Using GPT-4's component structure with enhanced accessibility features
                  </Text>
                </Paper>

                <Paper className={classes.synthesisItem} p="md">
                  <Group justify="space-between" mb="xs">
                    <Text fw={500}>Performance Optimizations</Text>
                    <Badge className={classes.badgeClaude} size="sm">Claude</Badge>
                  </Group>
                  <Text size="sm" c="dimmed">
                    Implementing Claude's lazy loading and caching strategies
                  </Text>
                </Paper>

                <Paper className={classes.synthesisItem} p="md">
                  <Group justify="space-between" mb="xs">
                    <Text fw={500}>Predictive Features</Text>
                    <Badge className={classes.badgeGemini} size="sm">Gemini</Badge>
                  </Group>
                  <Text size="sm" c="dimmed">
                    Adding Gemini's ML-based predictive health indicators
                  </Text>
                </Paper>
              </Stack>
            </Card>
          </Tabs.Panel>

          <Tabs.Panel value="performance">
            <Card shadow="xs" padding="lg">
              <Text size="lg" fw={600} mb="md">
                Performance Metrics
              </Text>
              
              <Grid>
                <Grid.Col span={6}>
                  <Paper p="md" withBorder>
                    <Text size="sm" fw={600} mb="md">Load Time Comparison</Text>
                    <Stack gap="sm">
                      <Box>
                        <Group justify="space-between" mb={4}>
                          <Text size="xs">Claude</Text>
                          <Text size="xs" fw={600}>156ms</Text>
                        </Group>
                        <Progress value={50} size="xs" color="green" />
                      </Box>
                      <Box>
                        <Group justify="space-between" mb={4}>
                          <Text size="xs">GPT-4</Text>
                          <Text size="xs" fw={600}>243ms</Text>
                        </Group>
                        <Progress value={78} size="xs" color="yellow" />
                      </Box>
                      <Box>
                        <Group justify="space-between" mb={4}>
                          <Text size="xs">Gemini</Text>
                          <Text size="xs" fw={600}>312ms</Text>
                        </Group>
                        <Progress value={100} size="xs" color="red" />
                      </Box>
                    </Stack>
                  </Paper>
                </Grid.Col>

                <Grid.Col span={6}>
                  <Paper p="md" withBorder>
                    <Text size="sm" fw={600} mb="md">Test Coverage</Text>
                    <Stack gap="sm">
                      <Box>
                        <Group justify="space-between" mb={4}>
                          <Text size="xs">Claude</Text>
                          <Text size="xs" fw={600}>92%</Text>
                        </Group>
                        <Progress value={92} size="xs" color="green" />
                      </Box>
                      <Box>
                        <Group justify="space-between" mb={4}>
                          <Text size="xs">GPT-4</Text>
                          <Text size="xs" fw={600}>88%</Text>
                        </Group>
                        <Progress value={88} size="xs" color="blue" />
                      </Box>
                      <Box>
                        <Group justify="space-between" mb={4}>
                          <Text size="xs">Gemini</Text>
                          <Text size="xs" fw={600}>85%</Text>
                        </Group>
                        <Progress value={85} size="xs" color="violet" />
                      </Box>
                    </Stack>
                  </Paper>
                </Grid.Col>
              </Grid>
            </Card>
          </Tabs.Panel>

          <Tabs.Panel value="assignment">
            <Card shadow="xs" padding="lg">
              <Text size="lg" fw={600} mb="md">
                Task Assignment
              </Text>
              
              <Stack gap="md">
                <Paper p="md" withBorder>
                  <Group justify="space-between" mb="xs">
                    <Box>
                      <Text fw={500}>Project Health Widget</Text>
                      <Text size="xs" c="dimmed">Feature implementation</Text>
                    </Box>
                    <Badge color="green" size="sm">Assigned to GPT-4</Badge>
                  </Group>
                  <Progress value={75} size="xs" mt="sm" />
                </Paper>

                <Paper p="md" withBorder>
                  <Group justify="space-between" mb="xs">
                    <Box>
                      <Text fw={500}>Quick Actions Bar</Text>
                      <Text size="xs" c="dimmed">In competition</Text>
                    </Box>
                    <Badge color="yellow" size="sm">3 agents competing</Badge>
                  </Group>
                  <Progress value={30} size="xs" mt="sm" />
                </Paper>

                <Paper p="md" withBorder>
                  <Group justify="space-between" mb="xs">
                    <Box>
                      <Text fw={500}>Activity Feed</Text>
                      <Text size="xs" c="dimmed">Queued</Text>
                    </Box>
                    <Badge color="gray" size="sm">Waiting</Badge>
                  </Group>
                  <Progress value={0} size="xs" mt="sm" />
                </Paper>
              </Stack>
            </Card>
          </Tabs.Panel>
        </Box>
      </Tabs>
    </Box>
  );
}