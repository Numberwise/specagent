import { useEffect } from 'react';
import { Box, Text, UnstyledButton, Stack, Loader, Alert } from '@mantine/core';
import { IconFolder, IconFile, IconChevronLeft } from '@tabler/icons-react';
import { useFileStore } from '../stores/fileStore';
import path from 'path-browserify';

interface FileExplorerProps {
  onFileSelect?: (filename: string) => void;
}

export function FileExplorer({ onFileSelect }: FileExplorerProps) {
  const {
    currentPath,
    files,
    loading,
    error,
    selectedFile,
    setCurrentPath,
    setFiles,
    setLoading,
    setError,
    setSelectedFile
  } = useFileStore();

  useEffect(() => {
    loadFiles(currentPath);
  }, [currentPath]);

  async function loadFiles(dirPath: string) {
    setLoading(true);
    setError(null);

    try {
      const items = await window.api.files.list({ dirPath });
      setFiles(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files');
    } finally {
      setLoading(false);
    }
  }

  function handleItemClick(item: any) {
    if (item.isDirectory) {
      setCurrentPath(item.path);
      setSelectedFile(null);
    } else {
      setSelectedFile(item.path);
      if (onFileSelect) {
        onFileSelect(item.name);
      }
    }
  }

  function navigateUp() {
    const parentPath = path.dirname(currentPath);
    if (parentPath !== currentPath) {
      setCurrentPath(parentPath);
    }
  }

  if (loading) return <Loader size="sm" />;
  if (error)
    return (
      <Alert color="red" title="Error">
        {error}
      </Alert>
    );

  return (
    <Stack gap="xs">
      <UnstyledButton onClick={navigateUp} p="xs">
        <Box style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconChevronLeft size={16} />
          <Text size="sm">Back</Text>
        </Box>
      </UnstyledButton>

      <Text size="xs" c="dimmed" px="xs">
        {currentPath}
      </Text>

      {files.map((item) => (
        <UnstyledButton
          key={item.path}
          onClick={() => handleItemClick(item)}
          p="xs"
          style={(theme) => ({
            backgroundColor: selectedFile === item.path ? theme.colors.blue[0] : 'transparent',
            borderRadius: theme.radius.sm
          })}
        >
          <Box style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {item.isDirectory ? <IconFolder size={16} /> : <IconFile size={16} />}
            <Text size="sm">{item.name}</Text>
          </Box>
        </UnstyledButton>
      ))}
    </Stack>
  );
}
