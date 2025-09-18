import { Menu, Group, Text, Badge, ActionIcon, rem } from '@mantine/core';
import { IconCheck, IconCpu, IconDatabase } from '@tabler/icons-react';
import { ProjectIcon } from './ProjectIcon';
import classes from './ProjectList.module.css';

export interface Project {
  id: string;
  name: string;
  path: string;
  type: 'webapp' | 'api' | 'fullstack' | 'mobile' | 'desktop' | 'library' | 'default';
  status: 'active' | 'sleeping' | 'archived';
  lastOpened: Date;
  createdAt: Date;
  resources?: {
    cpu?: number;
    memory?: number;
  };
}

interface ProjectListProps {
  projects: Project[];
  currentId?: string;
  onSelect: (projectId: string) => void;
}

export function ProjectList({ projects, currentId, onSelect }: ProjectListProps) {
  const formatLastOpened = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'active': return 'green';
      case 'sleeping': return 'yellow';
      case 'archived': return 'gray';
      default: return 'gray';
    }
  };

  return (
    <>
      {projects.map((project) => (
        <Menu.Item
          key={project.id}
          onClick={() => onSelect(project.id)}
          className={classes.projectItem}
          rightSection={
            currentId === project.id && (
              <IconCheck size={16} className={classes.checkIcon} />
            )
          }
        >
          <Group gap="sm" wrap="nowrap">
            <ProjectIcon type={project.type} size={18} />
            <div style={{ flex: 1 }}>
              <Group gap="xs" wrap="nowrap">
                <Text size="sm" fw={500}>
                  {project.name}
                </Text>
                <Badge 
                  size="xs" 
                  variant="dot" 
                  color={getStatusColor(project.status)}
                >
                  {project.status}
                </Badge>
              </Group>
              <Group gap="xs" wrap="nowrap">
                <Text size="xs" c="dimmed">
                  {formatLastOpened(project.lastOpened)}
                </Text>
                {project.resources && (
                  <>
                    <Text size="xs" c="dimmed">•</Text>
                    <Group gap={4} wrap="nowrap">
                      <IconCpu size={12} />
                      <Text size="xs" c="dimmed">
                        {project.resources.cpu}%
                      </Text>
                    </Group>
                    <Group gap={4} wrap="nowrap">
                      <IconDatabase size={12} />
                      <Text size="xs" c="dimmed">
                        {project.resources.memory}MB
                      </Text>
                    </Group>
                  </>
                )}
              </Group>
            </div>
          </Group>
        </Menu.Item>
      ))}
    </>
  );
}