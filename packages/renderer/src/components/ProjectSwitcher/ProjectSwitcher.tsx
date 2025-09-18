import { useState, useRef, useEffect } from 'react';
import { 
  UnstyledButton, 
  Group, 
  Text, 
  Menu, 
  ActionIcon,
  Badge,
  Divider,
  rem,
  Loader,
  Modal,
  TextInput,
  Button,
  Stack,
  Card,
  Alert
} from '@mantine/core';
import { 
  IconChevronDown, 
  IconPlus, 
  IconFolder, 
  IconArchive,
  IconClock,
  IconSettings,
  IconFolderOpen,
  IconAlertCircle
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useProjectStore } from '../../stores/projectStore';
import { ProjectList } from './ProjectList';
import { NewProjectModal } from './NewProjectModal';
import { ProjectIcon } from './ProjectIcon';
import classes from './ProjectSwitcher.module.css';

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

export function ProjectSwitcher() {
  const { current, recent, switching } = useProjectStore();
  const [menuOpened, setMenuOpened] = useState(false);
  const [newProjectModalOpened, setNewProjectModalOpened] = useState(false);
  const [openProjectModalOpened, setOpenProjectModalOpened] = useState(false);
  const [selectedPath, setSelectedPath] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectState, setProjectState] = useState<ProjectState | null>(null);
  const [loading, setLoading] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleProjectSelect = async (projectId: string) => {
    setMenuOpened(false);
    await useProjectStore.getState().switchProject(projectId);
  };

  const handleNewProject = () => {
    setMenuOpened(false);
    setNewProjectModalOpened(true);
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
      setOpenProjectModalOpened(false);
      setSelectedPath('');
      setProjectName('');
      setProjectState(null);
      // Refresh project list
      await useProjectStore.getState().loadProjects();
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
      setOpenProjectModalOpened(false);
      setSelectedPath('');
      setProjectName('');
      setProjectState(null);
      // Refresh project list
      await useProjectStore.getState().loadProjects();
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

  return (
    <>
      <Menu
        opened={menuOpened}
        onChange={setMenuOpened}
        position="bottom-start"
        withinPortal
        width={320}
      >
        <Menu.Target>
          <UnstyledButton 
            ref={buttonRef}
            className={classes.projectButton}
            data-menu-opened={menuOpened}
          >
            <Group gap="xs" wrap="nowrap">
              {switching ? (
                <Loader size="sm" />
              ) : (
                <ProjectIcon 
                  type={current?.type || 'default'} 
                  size={20} 
                />
              )}
              <div style={{ flex: 1 }}>
                <Text size="sm" fw={600} className={classes.projectName}>
                  {current?.name || 'No Project'}
                </Text>
                {current && (
                  <Text size="xs" c="dimmed" className={classes.projectPath}>
                    {current.path}
                  </Text>
                )}
              </div>
              <IconChevronDown 
                size={16} 
                className={classes.chevron}
                style={{ 
                  transform: menuOpened ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 200ms ease'
                }}
              />
            </Group>
          </UnstyledButton>
        </Menu.Target>

        <Menu.Dropdown>
          {recent.length > 0 && (
            <>
              <Menu.Label>Recent Projects</Menu.Label>
              <ProjectList 
                projects={recent}
                currentId={current?.id}
                onSelect={handleProjectSelect}
              />
              <Divider my="xs" />
            </>
          )}

          <Menu.Item
            leftSection={<IconPlus size={16} />}
            onClick={handleNewProject}
          >
            New Project
          </Menu.Item>
          
          <Menu.Item
            leftSection={<IconFolder size={16} />}
            onClick={() => {
              setMenuOpened(false);
              setOpenProjectModalOpened(true);
            }}
          >
            Open Project
          </Menu.Item>

          <Divider my="xs" />

          <Menu.Item
            leftSection={<IconArchive size={16} />}
            onClick={() => {
              setMenuOpened(false);
              // TODO: Navigate to archived projects
            }}
          >
            Archived Projects
          </Menu.Item>

          <Menu.Item
            leftSection={<IconSettings size={16} />}
            onClick={() => {
              setMenuOpened(false);
              // TODO: Navigate to project settings
            }}
          >
            Project Settings
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>

      <NewProjectModal
        opened={newProjectModalOpened}
        onClose={() => setNewProjectModalOpened(false)}
      />

      {/* Open Project Modal */}
      <Modal
        opened={openProjectModalOpened}
        onClose={() => {
          setOpenProjectModalOpened(false);
          setSelectedPath('');
          setProjectName('');
          setProjectState(null);
        }}
        title="Open Project"
        size="lg"
      >
        <Stack>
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
        </Stack>
      </Modal>
    </>
  );
}