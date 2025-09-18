import { useEffect, useState } from 'react';
import { Stack, Text, Badge, Group, Loader, Alert, TextInput, Button } from '@mantine/core';
import { IconGitBranch } from '@tabler/icons-react';

export function BranchList() {
  const [repoPath, setRepoPath] = useState<string>('/Users/demo/project');
  const [branches, setBranches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadBranches() {
    if (!repoPath) return;

    setLoading(true);
    setError(null);

    try {
      const result = await window.api.git.branches({ repoPath });
      setBranches(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load branches');
      setBranches([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack>
      <TextInput
        value={repoPath}
        onChange={(e) => setRepoPath(e.target.value)}
        placeholder="Repository path"
        rightSection={
          <Button size="xs" onClick={loadBranches}>
            Load
          </Button>
        }
      />

      {loading && <Loader size="sm" />}

      {error && (
        <Alert color="red" title="Error">
          {error}
        </Alert>
      )}

      {!loading && !error && branches.length === 0 && (
        <Text c="dimmed" size="sm">
          No branches found
        </Text>
      )}

      {branches.map((branch) => (
        <Group key={branch} gap="xs">
          <IconGitBranch size={16} />
          <Text size="sm">{branch}</Text>
          {branch.startsWith('*') && (
            <Badge size="xs" color="green">
              current
            </Badge>
          )}
        </Group>
      ))}
    </Stack>
  );
}
