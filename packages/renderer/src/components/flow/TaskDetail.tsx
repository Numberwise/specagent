import { Box, Text, TextInput, Textarea, Select, NumberInput, Button, Group, Stack, Paper, Badge, ActionIcon, Menu } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useState, useEffect } from 'react';
import { IconTrash, IconDots, IconArchive, IconCheck } from '@tabler/icons-react';
import { tasksApi, type Task, type UpdateTaskInput } from '../../api/tasks.api';
import { notifications } from '@mantine/notifications';
import classes from './FlowViews.module.css';

interface TaskDetailProps {
  taskId: string | null;
  onClose?: () => void;
  onTaskDeleted?: (taskId: string) => void;
}

export function TaskDetail({ taskId, onClose, onTaskDeleted }: TaskDetailProps) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const form = useForm<UpdateTaskInput>({
    initialValues: {
      title: '',
      description: '',
      type: 'feature',
      status: 'todo',
      priority: 'medium',
      impact: '',
      points: 1,
      ticketId: '',
      lane: undefined,
      week: undefined,
      urgent: false,
      important: false,
    },
    validate: {
      title: (value) => value?.trim() ? null : 'Title is required',
    },
  });

  // Load task when taskId changes
  useEffect(() => {
    if (taskId) {
      loadTask();
    } else {
      setTask(null);
      form.reset();
    }
  }, [taskId]);

  // Listen for real-time updates
  useEffect(() => {
    const handleTaskUpdate = (event: { action: string; task?: Task; taskId?: string }) => {
      if (event.taskId === taskId && event.action === 'updated' && event.task) {
        setTask(event.task);
        form.setValues({
          title: event.task.title,
          description: event.task.description || '',
          type: event.task.type,
          status: event.task.status,
          priority: event.task.priority,
          impact: event.task.impact || '',
          points: event.task.points,
          ticketId: event.task.ticketId || '',
          lane: event.task.lane,
          week: event.task.week ?? undefined,
          urgent: event.task.urgent,
          important: event.task.important,
        });
      }
    };
    
    tasksApi.onUpdate(handleTaskUpdate);
    
    return () => {
      tasksApi.offUpdate(handleTaskUpdate);
    };
  }, [taskId]);

  const loadTask = async () => {
    if (!taskId) return;
    
    try {
      setLoading(true);
      const tasks = await tasksApi.list({
        filters: { 
          // We need to fetch by ID, but the API doesn't support that yet
          // So we fetch all and filter client-side
        }
      });
      
      const foundTask = tasks.find(t => t.id === taskId);
      if (foundTask) {
        setTask(foundTask);
        form.setValues({
          title: foundTask.title,
          description: foundTask.description || '',
          type: foundTask.type,
          status: foundTask.status,
          priority: foundTask.priority,
          impact: foundTask.impact || '',
          points: foundTask.points,
          ticketId: foundTask.ticketId || '',
          lane: foundTask.lane,
          week: foundTask.week ?? undefined,
          urgent: foundTask.urgent,
          important: foundTask.important,
        });
      }
    } catch (error) {
      console.error('Failed to load task:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to load task details',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: UpdateTaskInput) => {
    if (!task) return;
    
    try {
      setSaving(true);
      await tasksApi.update(task.id, values);
      notifications.show({
        title: 'Success',
        message: 'Task updated successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });
    } catch (error) {
      console.error('Failed to update task:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to update task',
        color: 'red',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await tasksApi.delete(task.id);
      notifications.show({
        title: 'Success',
        message: 'Task deleted successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });
      if (onTaskDeleted) {
        onTaskDeleted(task.id);
      }
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to delete task',
        color: 'red',
      });
    }
  };

  const handleArchive = async () => {
    if (!task) return;
    
    try {
      await tasksApi.update(task.id, { status: 'archived' });
      notifications.show({
        title: 'Success',
        message: 'Task archived successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Failed to archive task:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to archive task',
        color: 'red',
      });
    }
  };

  if (!taskId) {
    return (
      <Box style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text size="sm" c="dimmed">Select a task to view details</Text>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading task...</Text>
      </Box>
    );
  }

  if (!task) {
    return (
      <Box style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text size="sm" c="dimmed">Task not found</Text>
      </Box>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo': return 'gray';
      case 'in_progress': return 'blue';
      case 'completed': return 'green';
      case 'archived': return 'dark';
      default: return 'gray';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  return (
    <Box style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper p="md" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
        <Group justify="space-between">
          <Group>
            <Badge color={getStatusColor(task.status)} variant="filled">
              {task.status.replace('_', ' ').toUpperCase()}
            </Badge>
            <Badge color={getPriorityColor(task.priority)} variant="light">
              {task.priority.toUpperCase()}
            </Badge>
            {task.type && (
              <Badge variant="outline">
                {task.type.toUpperCase()}
              </Badge>
            )}
          </Group>
          
          <Group>
            <Menu shadow="md" width={200}>
              <Menu.Target>
                <ActionIcon variant="subtle">
                  <IconDots size={18} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item
                  icon={<IconArchive size={16} />}
                  onClick={handleArchive}
                >
                  Archive Task
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item
                  color="red"
                  icon={<IconTrash size={16} />}
                  onClick={handleDelete}
                >
                  Delete Task
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Paper>

      <Box style={{ flex: 1, overflow: 'auto' }} p="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput
              label="Title"
              placeholder="Enter task title"
              required
              {...form.getInputProps('title')}
            />
            
            <Textarea
              label="Description"
              placeholder="Enter task description"
              minRows={4}
              {...form.getInputProps('description')}
            />
            
            <Group grow>
              <Select
                label="Type"
                data={[
                  { value: 'feature', label: 'Feature' },
                  { value: 'bug', label: 'Bug' },
                  { value: 'refactor', label: 'Refactor' },
                  { value: 'ops', label: 'Ops' },
                  { value: 'other', label: 'Other' },
                ]}
                {...form.getInputProps('type')}
              />
              
              <Select
                label="Status"
                data={[
                  { value: 'todo', label: 'To Do' },
                  { value: 'in_progress', label: 'In Progress' },
                  { value: 'completed', label: 'Completed' },
                  { value: 'archived', label: 'Archived' },
                ]}
                {...form.getInputProps('status')}
              />
            </Group>
            
            <Group grow>
              <Select
                label="Priority"
                data={[
                  { value: 'urgent', label: 'Urgent' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ]}
                {...form.getInputProps('priority')}
              />
              
              <NumberInput
                label="Story Points"
                min={1}
                max={21}
                {...form.getInputProps('points')}
              />
            </Group>
            
            <TextInput
              label="Ticket ID"
              placeholder="e.g., JIRA-123"
              {...form.getInputProps('ticketId')}
            />
            
            <TextInput
              label="Impact"
              placeholder="Describe the impact of this task"
              {...form.getInputProps('impact')}
            />
            
            <Group mt="md">
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
              {onClose && (
                <Button variant="subtle" onClick={onClose}>
                  Cancel
                </Button>
              )}
            </Group>
          </Stack>
        </form>
      </Box>
    </Box>
  );
}