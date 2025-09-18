import { Box, Text, Badge, Group, Card, Stack, ScrollArea, Button, ActionIcon, Modal, TextInput, Select, NumberInput, Textarea } from '@mantine/core';
import { IconGripVertical, IconAlertCircle, IconBug, IconRefresh, IconSettings2, IconStar, IconHammer, IconPlus } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { tasksApi, type Task, type CreateTaskInput } from '../../api/tasks.api';
import { useForm } from '@mantine/form';
import classes from './FlowViews.module.css';

// Map refactor to debt for compatibility
const mapTaskType = (type: string): string => {
  if (type === 'refactor') return 'debt';
  return type;
};

const reverseMapTaskType = (type: string): Task['type'] => {
  if (type === 'debt') return 'refactor';
  return type as Task['type'];
};

const columns = [
  { id: 'feature', title: 'Feature', color: 'blue', icon: IconStar },
  { id: 'bug', title: 'Bug', color: 'red', icon: IconBug },
  { id: 'debt', title: 'Refactor', color: 'violet', icon: IconRefresh },
  { id: 'other', title: 'Other', color: 'gray', icon: IconHammer },
];

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high': return 'red';
    case 'medium': return 'yellow';
    case 'low': return 'green';
    default: return 'gray';
  }
};

interface KanbanViewProps {
  onTaskSelect?: (taskId: string) => void;
}

export function KanbanView({ onTaskSelect }: KanbanViewProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  
  // Form for creating new tasks
  const form = useForm<CreateTaskInput>({
    initialValues: {
      title: '',
      description: '',
      type: 'feature',
      priority: 'medium',
      impact: '',
      points: 1,
      ticketId: '',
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

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, type: string) => {
    e.preventDefault();
    if (draggedTask) {
      const newType = reverseMapTaskType(type);
      if (draggedTask.type !== newType) {
        try {
          await tasksApi.update(draggedTask.id, { type: newType });
          // Update will trigger real-time update handler
        } catch (error) {
          console.error('Failed to update task:', error);
          loadTasks();
        }
      }
    }
  };
  
  const handleCreateTask = async (values: CreateTaskInput) => {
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
      // Could add error notification here
    }
  };

  const getColumnTasks = (type: string) => {
    return tasks.filter(task => mapTaskType(task.type) === type);
  };

  const getTotalPoints = (type: string) => {
    return getColumnTasks(type).reduce((sum, task) => sum + task.points, 0);
  };

  if (loading) {
    return (
      <Box style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading tasks...</Text>
      </Box>
    );
  }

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
      
      <Box className={classes.kanbanContainer}>
        {columns.map(column => {
          const Icon = column.icon;
          const columnTasks = getColumnTasks(column.id);
          const totalPoints = getTotalPoints(column.id);
          
          return (
            <Box key={column.id} className={classes.kanbanLane}>
              <Box className={classes.laneHeader}>
                <Group justify="space-between">
                  <Group gap="xs">
                    <Box className={classes.laneIndicator} style={{ backgroundColor: `var(--mantine-color-${column.color}-6)` }} />
                    <Icon size={20} color={`var(--mantine-color-${column.color}-6)`} />
                    <Text size="sm" fw={600}>{column.title}</Text>
                  </Group>
                  <Group gap="xs">
                    <Badge size="sm" variant="light" color={column.color}>
                      {columnTasks.length}
                    </Badge>
                    <Badge size="sm" variant="filled" color={column.color}>
                      {totalPoints}pt
                    </Badge>
                  </Group>
                </Group>
              </Box>
            
            <ScrollArea className={classes.laneContent}>
              <Stack 
                gap="sm"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
                style={{ minHeight: '100px' }}
              >
                {columnTasks.map(task => (
                  <Card
                    key={task.id}
                    className={classes.taskCard}
                    draggable
                    onDragStart={() => handleDragStart(task)}
                    onDragEnd={handleDragEnd}
                    onClick={() => onTaskSelect && onTaskSelect(task.id)}
                    opacity={draggedTask?.id === task.id ? 0.5 : 1}
                    style={{ cursor: 'pointer' }}
                  >
                    <Group justify="space-between" mb={4}>
                      <Text size="sm" fw={500} lineClamp={1}>
                        {task.title}
                      </Text>
                      <Badge 
                        size="xs" 
                        variant="light" 
                        color={getPriorityColor(task.priority)}
                      >
                        {task.priority[0].toUpperCase()}
                      </Badge>
                    </Group>
                    
                    {task.description && (
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {task.description}
                      </Text>
                    )}
                    
                    <Group justify="space-between" mt={4}>
                      <Text size="xs" c="dimmed">
                        {task.impact || task.ticketId}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {task.points}pt
                      </Text>
                    </Group>
                  </Card>
                ))}
              </Stack>
            </ScrollArea>
          </Box>
        );
      })}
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