import { useState } from 'react';
import { 
  Modal, 
  TextInput, 
  Select, 
  Button, 
  Group, 
  Text, 
  Stack,
  Alert,
  rem
} from '@mantine/core';
import { 
  IconFolder, 
  IconBrandReact, 
  IconApi, 
  IconDeviceMobile, 
  IconDeviceDesktop,
  IconPackage,
  IconStack,
  IconAlertCircle
} from '@tabler/icons-react';
import { useProjectStore } from '../../stores/projectStore';

interface NewProjectModalProps {
  opened: boolean;
  onClose: () => void;
}

const PROJECT_TYPES = [
  { value: 'webapp', label: 'Web Application', icon: IconBrandReact },
  { value: 'api', label: 'API Service', icon: IconApi },
  { value: 'fullstack', label: 'Full Stack', icon: IconStack },
  { value: 'mobile', label: 'Mobile App', icon: IconDeviceMobile },
  { value: 'desktop', label: 'Desktop App', icon: IconDeviceDesktop },
  { value: 'library', label: 'Library/Package', icon: IconPackage },
];

export function NewProjectModal({ opened, onClose }: NewProjectModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<string>('webapp');
  const [path, setPath] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Project name is required');
      return;
    }

    setCreating(true);
    setError(null);

    try {
      await useProjectStore.getState().createProject({
        name: name.trim(),
        type: type as any,
        path: path || undefined
      });
      
      // Reset form
      setName('');
      setType('webapp');
      setPath('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const handleSelectDirectory = async () => {
    try {
      const selectedPath = await window.api.projects.selectDirectory();
      if (selectedPath) {
        setPath(selectedPath);
      }
    } catch (error) {
      console.error('Failed to select directory:', error);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Create New Project"
      size="md"
    >
      <Stack>
        <TextInput
          label="Project Name"
          placeholder="My Awesome Project"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          required
          error={error && error.includes('name') ? error : undefined}
        />

        <Select
          label="Project Type"
          value={type}
          onChange={(value) => value && setType(value)}
          data={PROJECT_TYPES.map(({ value, label }) => ({
            value,
            label
          }))}
          allowDeselect={false}
        />

        <div>
          <Text size="sm" fw={500} mb={4}>
            Project Location (Optional)
          </Text>
          <Group gap="xs">
            <TextInput
              placeholder="Select or enter project directory"
              value={path}
              onChange={(e) => setPath(e.currentTarget.value)}
              style={{ flex: 1 }}
              rightSection={
                <IconFolder 
                  size={16} 
                  style={{ cursor: 'pointer' }}
                  onClick={handleSelectDirectory}
                />
              }
            />
          </Group>
          <Text size="xs" c="dimmed" mt={4}>
            Leave empty to use default workspace
          </Text>
        </div>

        {error && !error.includes('name') && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
          >
            {error}
          </Alert>
        )}

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose} disabled={creating}>
            Cancel
          </Button>
          <Button onClick={handleCreate} loading={creating}>
            Create Project
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}