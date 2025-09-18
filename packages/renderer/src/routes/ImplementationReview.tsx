import { Box, Title, Paper, Text } from '@mantine/core';

export function ImplementationReview() {
  return (
    <Box>
      <Title order={2} mb="lg">
        Implementation Review
      </Title>

      <Paper shadow="xs" p="md">
        <Text fw={500} mb="sm">
          Review Implementation
        </Text>
        <Text c="dimmed">
          This section will show the generated implementation for review and editing.
        </Text>
      </Paper>
    </Box>
  );
}
