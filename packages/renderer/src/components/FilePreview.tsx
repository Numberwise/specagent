import { useEffect, useState } from 'react';
import { Box, Text, Code, ScrollArea, Loader, Alert } from '@mantine/core';
import { useFileStore } from '../stores/fileStore';

export function FilePreview() {
  const selectedFile = useFileStore((state) => state.selectedFile);
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedFile) {
      loadFile(selectedFile);
    } else {
      setContent('');
    }
  }, [selectedFile]);

  async function loadFile(filePath: string) {
    setLoading(true);
    setError(null);

    try {
      const result = await window.api.files.read({ filePath });
      setContent(result.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read file');
      setContent('');
    } finally {
      setLoading(false);
    }
  }

  if (!selectedFile) {
    return (
      <Box p="md">
        <Text c="dimmed" size="sm">
          Select a file to preview
        </Text>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box p="md">
        <Loader size="sm" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p="md">
        <Alert color="red" title="Error">
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <ScrollArea h="100%">
      <Box p="md">
        <Text size="xs" c="dimmed" mb="sm">
          {selectedFile}
        </Text>
        <Code block>{content}</Code>
      </Box>
    </ScrollArea>
  );
}
