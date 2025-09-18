import { Box, Title, Paper, Text, Timeline } from '@mantine/core';
import { IconGitBranch, IconFileCode, IconPlayerPlay, IconCheck } from '@tabler/icons-react';

export function ProcessAudit() {
  return (
    <Box>
      <Title order={2} mb="lg">
        Process Audit
      </Title>

      <Paper shadow="xs" p="md">
        <Text fw={500} mb="md">
          Audit Trail
        </Text>

        <Timeline active={1} bulletSize={24} lineWidth={2}>
          <Timeline.Item bullet={<IconGitBranch size={12} />} title="Branch Created">
            <Text c="dimmed" size="sm">
              feature/new-component
            </Text>
            <Text size="xs" c="dimmed">
              2 hours ago
            </Text>
          </Timeline.Item>

          <Timeline.Item bullet={<IconFileCode size={12} />} title="Story Defined">
            <Text c="dimmed" size="sm">
              Created user story specification
            </Text>
            <Text size="xs" c="dimmed">
              1 hour ago
            </Text>
          </Timeline.Item>

          <Timeline.Item bullet={<IconPlayerPlay size={12} />} title="Agents Deployed">
            <Text c="dimmed" size="sm">
              3 agents started competition
            </Text>
            <Text size="xs" c="dimmed">
              30 minutes ago
            </Text>
          </Timeline.Item>

          <Timeline.Item bullet={<IconCheck size={12} />} title="Implementation Complete">
            <Text c="dimmed" size="sm">
              Ready for review
            </Text>
            <Text size="xs" c="dimmed">
              Just now
            </Text>
          </Timeline.Item>
        </Timeline>
      </Paper>
    </Box>
  );
}
