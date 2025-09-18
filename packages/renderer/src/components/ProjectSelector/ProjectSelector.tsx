import React, { useState, useEffect } from 'react';
import { 
  Modal, 
  Button, 
  Group, 
  TextInput, 
  Stack,
  Card,
  Text,
  Badge,
  Menu,
  ActionIcon,
  Loader,
  Center,
  ThemeIcon,
  Title,
  Divider,
  Alert
} from '@mantine/core';
import { 
  IconFolder, 
  IconFolderOpen, 
  IconPlus, 
  IconChevronDown,
  IconClock,
  IconTrash,
  IconFolderPlus,
  IconAlertCircle
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';

interface ProjectConfig {
  id: string;
  name: string;
  path: string;
  lastOpened: string;
}

interface ProjectState {
  isInitialized: boolean;
  config?: ProjectConfig;
  error?: string;
}

export function ProjectSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentProject, setCurrentProject] = useState<ProjectConfig | null>(null);
  const [recentProjects, setRecentProjects] = useState<ProjectConfig[]>([]);
  const [selectedPath, setSelectedPath] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectState, setProjectState] = useState<ProjectState | null>(null);

  // Load current project and recent projects on mount
  useEffect(() => {
    loadProjectData();
    
    // Subscribe to project events
    const unsubInitialized = window.api.project.onInitialized(() => {
      loadProjectData();
      setIsOpen(false);
    });
    
    const unsubOpened = window.api.project.onOpened(() => {
      loadProjectData();
      setIsOpen(false);
    });

    return () => {
      unsubInitialized();
      unsubOpened();
    };
  }, []);

  const loadProjectData = async () => {
    try {
      const [current, recent] = await Promise.all([
        window.api.project.getCurrent(),
        window.api.project.getRecent()
      ]);
      setCurrentProject(current);
      setRecentProjects(recent);
    } catch (error) {
      console.error('Failed to load project data:', error);
    }
  };

  const handleSelectFolder = async () => {
    try {
      const folderPath = await window.api.project.selectFolder();
      if (folderPath) {
        setSelectedPath(folderPath);
        setLoading(true);
        
        // Check project state
        const state = await window.api.project.checkState(folderPath);
        setProjectState(state);
        
        if (state.isInitialized && state.config) {
          setProjectName(state.config.name);
        } else {
          // Extract folder name as default project name
          const folderName = folderPath.split(/[/\\]/).pop() || 'New Project';
          setProjectName(folderName);
        }
        
        setLoading(false);
      }
    } catch (error) {
      console.error('Failed to select folder:', error);
      setLoading(false);
      notifications.show({
        title: 'Error',
        message: 'Failed to select folder',
        color: 'red',
      });
    }
  };

  const handleOpenProject = async (projectPath: string) => {
    try {
      setLoading(true);
      await window.api.project.open(projectPath);
      notifications.show({
        title: 'Project Opened',
        message: 'Successfully opened project',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to open project',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInitializeProject = async () => {
    if (!selectedPath || !projectName.trim()) return;

    try {
      setLoading(true);
      await window.api.project.initialize(selectedPath, projectName.trim());
      notifications.show({
        title: 'Project Initialized',
        message: 'Successfully initialized new project',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to initialize project',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRecent = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await window.api.project.removeRecent(projectId);
      await loadProjectData();
    } catch (error) {
      console.error('Failed to remove project:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      {/* Project Selector Button */}
      <Menu shadow="md" width={250}>
        <Menu.Target>
          <Button 
            leftSection={<IconFolder size={16} />}
            rightSection={<IconChevronDown size={16} />}
            variant="subtle"
            size="sm"
          >
            {currentProject ? currentProject.name : 'No Project'}
          </Button>
        </Menu.Target>

        <Menu.Dropdown>
          <Menu.Label>Current Project</Menu.Label>
          {currentProject ? (
            <Menu.Item leftSection={<IconFolderOpen size={16} />}>
              <Text size="sm" weight={500}>{currentProject.name}</Text>
              <Text size="xs" c="dimmed">{currentProject.path}</Text>
            </Menu.Item>
          ) : (
            <Menu.Item disabled>
              <Text size="sm" c="dimmed">No project open</Text>
            </Menu.Item>
          )}

          <Menu.Divider />

          <Menu.Item
            leftSection={<IconFolderPlus size={16} />}
            onClick={() => setIsOpen(true)}
          >
            Open Project...
          </Menu.Item>

          {recentProjects.length > 0 && (
            <>
              <Menu.Divider />
              <Menu.Label>Recent Projects</Menu.Label>
              {recentProjects.slice(0, 5).map((project) => (
                <Menu.Item
                  key={project.id}
                  leftSection={<IconFolder size={16} />}
                  onClick={() => handleOpenProject(project.path)}
                >
                  <Group justify="space-between" wrap="nowrap">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Text size="sm" weight={500} truncate>{project.name}</Text>
                      <Text size="xs" c="dimmed" truncate>{formatDate(project.lastOpened)}</Text>
                    </div>
                  </Group>
                </Menu.Item>
              ))}
            </>
          )}
        </Menu.Dropdown>
      </Menu>

      {/* Project Selection Modal */}
      <Modal
        opened={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSelectedPath('');
          setProjectName('');
          setProjectState(null);
        }}
        title="Open Project"
        size="lg"
      >
        <Stack>
          {/* Folder Selection */}
          <Card withBorder p="lg">
            <Stack>
              <Group justify="space-between">
                <div>
                  <Text weight={500}>Select Project Folder</Text>
                  <Text size="sm" c="dimmed">
                    Choose a folder to open as a SpecAgent project
                  </Text>
                </div>
                <Button
                  leftSection={<IconFolder size={16} />}
                  onClick={handleSelectFolder}
                  loading={loading}
                >
                  Browse...
                </Button>
              </Group>

              {selectedPath && (
                <div>
                  <Text size="sm" weight={500}>Selected Path:</Text>
                  <Text size="sm" c="dimmed" style={{ wordBreak: 'break-all' }}>
                    {selectedPath}
                  </Text>
                </div>
              )}

              {projectState && (
                <>
                  <Divider />
                  {projectState.isInitialized && projectState.config ? (
                    <Alert 
                      icon={<IconFolderOpen size={16} />} 
                      title="Existing Project Found"
                      color="blue"
                    >
                      This folder contains an existing SpecAgent project.
                      <Button
                        size="sm"
                        mt="sm"
                        onClick={() => handleOpenProject(selectedPath)}
                        loading={loading}
                      >
                        Open Project
                      </Button>
                    </Alert>
                  ) : (
                    <Stack>
                      <Alert 
                        icon={<IconAlertCircle size={16} />} 
                        title="New Project"
                        color="yellow"
                      >
                        This folder is not yet a SpecAgent project. Initialize it to start using SpecAgent features.
                      </Alert>
                      
                      <TextInput
                        label="Project Name"
                        placeholder="Enter project name"
                        value={projectName}
                        onChange={(e) => setProjectName(e.currentTarget.value)}
                        required
                      />

                      <Button
                        leftSection={<IconPlus size={16} />}
                        onClick={handleInitializeProject}
                        loading={loading}
                        disabled={!projectName.trim()}
                      >
                        Initialize Project
                      </Button>
                    </Stack>
                  )}
                </>
              )}
            </Stack>
          </Card>

          {/* Recent Projects */}
          {recentProjects.length > 0 && !selectedPath && (
            <>
              <Divider label="Recent Projects" labelPosition="center" />
              <Stack gap="sm">
                {recentProjects.map((project) => (
                  <Card
                    key={project.id}
                    withBorder
                    p="sm"
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleOpenProject(project.path)}
                  >
                    <Group justify="space-between" wrap="nowrap">
                      <Group gap="sm" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                        <ThemeIcon variant="light" size="lg">
                          <IconFolder size={20} />
                        </ThemeIcon>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text weight={500} truncate>{project.name}</Text>
                          <Text size="xs" c="dimmed" truncate>{project.path}</Text>
                        </div>
                      </Group>
                      <Group gap="xs" wrap="nowrap">
                        <Badge size="sm" variant="light" leftSection={<IconClock size={12} />}>
                          {formatDate(project.lastOpened)}
                        </Badge>
                        <ActionIcon
                          variant="subtle"
                          color="gray"
                          size="sm"
                          onClick={(e) => handleRemoveRecent(project.id, e)}
                        >
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Group>
                    </Group>
                  </Card>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      </Modal>
    </>
  );
}