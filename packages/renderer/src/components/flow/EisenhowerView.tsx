import { Box, Text, Card, Stack, Badge, Group, Button, Modal, TextInput, Select, NumberInput, Textarea, Switch } from '@mantine/core';
import { IconFlame, IconCalendar, IconUsers, IconTrash, IconPlus } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { tasksApi, type Task, type CreateTaskInput } from '../../api/tasks.api';
import { useForm } from '@mantine/form';
import classes from './FlowViews.module.css';

const getTypeColor = (type: string) => {
  switch (type) {
    case 'feature': return 'blue';
    case 'bug': return 'red';
    case 'refactor': return 'violet';
    case 'ops': return 'green';
    case 'other': return 'gray';
    default: return 'gray';
  }
};

type QuadrantId = 'do' | 'schedule' | 'delegate' | 'delete';

interface QuadrantTasks {
  do: Task[];
  schedule: Task[];
  delegate: Task[];
  delete: Task[];
}

// Helper function to determine which quadrant a task belongs to
const getTaskQuadrant = (task: Task): QuadrantId => {
  if (task.urgent && task.important) return 'do';
  if (!task.urgent && task.important) return 'schedule';
  if (task.urgent && !task.important) return 'delegate';
  return 'delete';
};

export function EisenhowerView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [draggedFrom, setDraggedFrom] = useState<QuadrantId | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  
  // Form for creating new tasks
  const form = useForm<CreateTaskInput & { urgent: boolean; important: boolean }>({
    initialValues: {
      title: '',
      description: '',
      type: 'feature',
      priority: 'medium',
      impact: '',
      points: 1,
      ticketId: '',
      urgent: false,
      important: false,
    },
    validate: {
      title: (value) => value.trim() ? null : 'Title is required',
    },
  });
  
  // Load tasks on mount
  useEffect(() => {
    loadTasks();
    
    // Listen for real-time updates
    const handleTaskUpdate = (event: { action: string; task?: Task; taskId?: string }) => {
      if (event.action === 'created' || event.action === 'updated' || event.action === 'reordered') {
        loadTasks();
      } else if (event.action === 'deleted') {
        setTasks(prev => prev.filter(t => t.id !== event.taskId));
      }
    };
    
    tasksApi.onUpdate(handleTaskUpdate);
    
    return () => {
      tasksApi.offUpdate(handleTaskUpdate);
    };
  }, []);
  
  const loadTasks = async () => {
    try {
      setLoading(true);
      // Load tasks that have status 'todo' or 'in_progress'
      const allTasks = await tasksApi.list({
        filters: {
          status: ['todo', 'in_progress']
        },
        orderBy: { field: 'priority', direction: 'desc' }
      });
      setTasks(allTasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Organize tasks into quadrants
  const getQuadrantTasks = (): QuadrantTasks => {
    const quadrants: QuadrantTasks = { do: [], schedule: [], delegate: [], delete: [] };
    tasks.forEach(task => {
      const quadrant = getTaskQuadrant(task);
      quadrants[quadrant].push(task);
    });
    return quadrants;
  };

  const handleDragStart = (task: Task, quadrant: QuadrantId) => {
    setDraggedTask(task);
    setDraggedFrom(quadrant);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDraggedFrom(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, quadrantId: QuadrantId) => {
    e.preventDefault();
    if (draggedTask && draggedFrom && draggedFrom !== quadrantId) {
      // Determine new urgent/important values based on quadrant
      let urgent = false;
      let important = false;
      
      switch (quadrantId) {
        case 'do':
          urgent = true;
          important = true;
          break;
        case 'schedule':
          urgent = false;
          important = true;
          break;
        case 'delegate':
          urgent = true;
          important = false;
          break;
        case 'delete':
          urgent = false;
          important = false;
          break;
      }
      
      try {
        await tasksApi.update(draggedTask.id, { urgent, important });
        // Update will trigger real-time update handler
      } catch (error) {
        console.error('Failed to update task:', error);
        loadTasks();
      }
    }
  };
  
  const handleCreateTask = async (values: CreateTaskInput & { urgent: boolean; important: boolean }) => {
    try {
      await tasksApi.create({
        ...values,
        projectId: 'default', // Using default project for now
      });
      
      // Reset form and close modal
      form.reset();
      setCreateModalOpen(false);
      
      // Tasks will be reloaded via real-time update listener
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const quadrants = [
    {
      id: 'do' as const,
      title: '🔥 DO NOW',
      subtitle: 'Urgent + Important',
      className: classes.quadrantDo,
      icon: <IconFlame size={20} />,
    },
    {
      id: 'schedule' as const,
      title: '📅 SCHEDULE',
      subtitle: 'Important',
      className: classes.quadrantSchedule,
      icon: <IconCalendar size={20} />,
    },
    {
      id: 'delegate' as const,
      title: '🤝 DELEGATE',
      subtitle: 'Urgent',
      className: classes.quadrantDelegate,
      icon: <IconUsers size={20} />,
    },
    {
      id: 'delete' as const,
      title: '🗑️ DELETE',
      subtitle: 'Neither',
      className: classes.quadrantDelete,
      icon: <IconTrash size={20} />,
    },
  ];
  
  if (loading) {
    return (
      <Box style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading tasks...</Text>
      </Box>
    );
  }
  
  const quadrantTasks = getQuadrantTasks();

  return (
    <Box style={{ height: '100%', position: 'relative' }}>
      {/* Create Task Button - positioned absolutely */}
      <Button 
        leftIcon={<IconPlus size={16} />} 
        onClick={() => setCreateModalOpen(true)}
        style={{ position: 'absolute', top: -40, right: 20, zIndex: 10 }}
      >
        New Task
      </Button>
      
      <Box className={classes.eisenhowerContainer}>
        {quadrants.map((quadrant) => (
          <Box
            key={quadrant.id}
            className={`${classes.matrixQuadrant} ${quadrant.className}`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, quadrant.id)}
          >
            <Box className={classes.quadrantHeader}>
              <Group gap="xs">
                <Text>{quadrant.title}</Text>
                <Text size="sm" c="dimmed">({quadrant.subtitle})</Text>
              </Group>
            </Box>
            <Stack gap="xs">
              {quadrantTasks[quadrant.id].map((task) => (
                <Card
                  key={task.id}
                  className={classes.taskCard}
                  draggable
                  onDragStart={() => handleDragStart(task, quadrant.id)}
                  onDragEnd={handleDragEnd}
                  opacity={draggedTask?.id === task.id ? 0.5 : 1}
                >
                  <Group justify="space-between" mb="xs">
                    <Badge size="xs" variant="light" color={getTypeColor(task.type)}>
                      {task.type.toUpperCase()}
                    </Badge>
                    <Text size="xs" c="dimmed">{task.points} pts</Text>
                  </Group>
                  <Text size="sm" fw={500}>{task.title}</Text>
                  {task.impact && (
                    <Text size="xs" c="dimmed" mt="xs">
                      {task.impact === 'P0' || task.impact === 'P1' ? '🔥 ' : task.impact.includes('North Star') ? '⭐ ' : ''}{task.impact}
                    </Text>
                  )}
                </Card>
              ))}
            </Stack>
          </Box>
        ))}
      </Box>
      
      {/* Create Task Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Task"
        size="md"
      >
        <form onSubmit={form.onSubmit(handleCreateTask)}>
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
              minRows={3}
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
                label="Priority"
                data={[
                  { value: 'urgent', label: 'Urgent' },
                  { value: 'high', label: 'High' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'low', label: 'Low' },
                ]}
                {...form.getInputProps('priority')}
              />
            </Group>
            
            <Group>
              <Switch 
                label="Urgent"
                {...form.getInputProps('urgent', { type: 'checkbox' })}
              />
              <Switch 
                label="Important"
                {...form.getInputProps('important', { type: 'checkbox' })}
              />
            </Group>
            
            <Group grow>
              <TextInput
                label="Ticket ID"
                placeholder="e.g., JIRA-123"
                {...form.getInputProps('ticketId')}
              />
              
              <NumberInput
                label="Story Points"
                min={1}
                max={21}
                {...form.getInputProps('points')}
              />
            </Group>
            
            <TextInput
              label="Impact"
              placeholder="Describe the impact of this task"
              {...form.getInputProps('impact')}
            />
            
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={() => setCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Task</Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Box>
  );
}