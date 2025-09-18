import { Box, Text, Group, Badge, Stack, Card, Button, ActionIcon, ScrollArea, Modal, TextInput, Select, NumberInput, Textarea } from '@mantine/core';
import { IconChevronLeft, IconChevronRight, IconPlus } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { tasksApi, type Task, type CreateTaskInput } from '../../api/tasks.api';
import { useForm } from '@mantine/form';
import classes from './FlowViews.module.css';

// Use Task type from API, but create a simplified TaskCard for backward compatibility
type TaskCard = Pick<Task, 'id' | 'type' | 'title' | 'lane' | 'week' | 'ticketId'>;

const lanes = [
  { id: 'features', label: 'Features', percentage: 50, color: '#4078f2' },
  { id: 'bugs', label: 'Bugs', percentage: 30, color: '#e45649' },
  { id: 'refactor', label: 'Refactor', percentage: 15, color: '#a626a4' },
  { id: 'ops', label: 'Ops', percentage: 5, color: '#50a14f' },
];

const weeks = ['This Week', 'Week 2', 'Week 3', 'Week 4'];

// Initial tasks will be loaded from the database

export function TimelineView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [nowCollapsed, setNowCollapsed] = useState(false);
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
      lane: 'features',
      week: 0,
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
      // Load tasks with lane and week filters
      const allTasks = await tasksApi.list({
        filters: {
          lane: ['features', 'bugs', 'refactor', 'ops']
        },
        orderBy: { field: 'priorityOrder', direction: 'asc' }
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
    setDragOver(null);
  };

  const handleDragOver = (e: React.DragEvent, slotId: string) => {
    e.preventDefault();
    setDragOver(slotId);
  };

  const handleDragLeave = () => {
    setDragOver(null);
  };

  const handleDrop = async (e: React.DragEvent, lane: string, week: number) => {
    e.preventDefault();
    setDragOver(null);
    
    if (draggedTask && (draggedTask.lane !== lane || draggedTask.week !== week)) {
      try {
        await tasksApi.update(draggedTask.id, { lane, week });
        // Update will trigger real-time update handler
      } catch (error) {
        console.error('Failed to move task:', error);
        // Reload tasks to ensure consistency
        loadTasks();
      }
    }
  };

  const getTasksForSlot = (lane: string, week: number) => {
    return tasks.filter(task => task.lane === lane && task.week === week);
  };

  const getTypeColor = (type: string) => {
    const lane = lanes.find(l => l.id.includes(type) || (type === 'feature' && l.id === 'features'));
    return lane?.color || '#696c77';
  };

  // Calculate NOW marker position (25% through first week)
  const nowPosition = 150 + (120 * 0.25);

  // Calculate prioritized tasks for "Now" section
  const [priorityOrder, setPriorityOrder] = useState<string[]>([]);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const getPrioritizedTasks = () => {
    const allTasks = [...tasks];
    
    // If we have a custom priority order, use that
    if (priorityOrder.length > 0) {
      const orderedTasks = priorityOrder
        .map(id => allTasks.find(t => t.id === id))
        .filter(Boolean) as TaskCard[];
      
      // Add any remaining tasks that aren't in the priority order
      const remainingTasks = allTasks.filter(t => !priorityOrder.includes(t.id));
      
      return [...orderedTasks, ...remainingTasks].slice(0, 6);
    }
    
    // Otherwise use default sorting
    const lanePriority: { [key: string]: number } = {
      'bugs': 0,
      'features': 1,
      'refactor': 2,
      'ops': 3
    };
    
    return allTasks
      .sort((a, b) => {
        if (a.week !== b.week) return a.week - b.week;
        return lanePriority[a.lane] - lanePriority[b.lane];
      })
      .slice(0, 6); // Show top 6 tasks
  };

  const handleDragOverPriority = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDropPriority = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    setDragOverIndex(null);
    
    if (draggedTask) {
      const currentTasks = getPrioritizedTasks();
      const dragIndex = currentTasks.findIndex(t => t.id === draggedTask.id);
      
      if (dragIndex !== -1 && dragIndex !== dropIndex) {
        try {
          // Calculate new priority order
          const newOrder = currentTasks.map(t => t.id);
          const [removed] = newOrder.splice(dragIndex, 1);
          newOrder.splice(dropIndex, 0, removed);
          setPriorityOrder(newOrder);
          
          // Update task priority in database
          await tasksApi.reorder(draggedTask.id, dropIndex);
        } catch (error) {
          console.error('Failed to reorder task:', error);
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

  if (loading) {
    return (
      <Box style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text>Loading tasks...</Text>
      </Box>
    );
  }

  return (
    <Box style={{ height: '100%', padding: '20px', overflow: 'hidden' }}>
      <Box style={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'row',
        gap: '16px'
      }}>
        {/* Timeline Section */}
        <Box style={{ 
          flex: nowCollapsed ? '1 1 auto' : '0 0 70%', 
          overflow: 'auto'
        }}>
          <Box style={{ position: 'relative' }}>
            <Box className={classes.nowMarker} style={{ left: `${nowPosition}px` }} />
            
            <Box className={classes.timelineHeader}>
              <Group justify="space-between" style={{ marginBottom: '16px' }}>
                <Text size="lg" fw={700}>Timeline</Text>
                <Button leftIcon={<IconPlus size={16} />} onClick={() => setCreateModalOpen(true)}>
                  New Task
                </Button>
              </Group>
              <Box className={classes.timelineLaneHeader}>Lane / Week</Box>
              <Box className={classes.timelineDates}>
                {weeks.map((week, index) => (
                  <Box key={index} className={classes.timelineWeek}>
                    {week}
                  </Box>
                ))}
              </Box>
            </Box>
            
            <Box className={classes.timelineBody}>
              {lanes.map((lane) => (
                <Box key={lane.id} className={classes.timelineLane}>
                  <Box className={classes.timelineLaneLabel}>
                    <Box 
                      className={classes.laneIndicator} 
                      style={{ backgroundColor: lane.color, width: 12, height: 12 }} 
                    />
                    <Text size="sm">{lane.label}</Text>
                    <Text size="xs" c="dimmed">({lane.percentage}%)</Text>
                  </Box>
                  
                  <Box className={classes.timelineLaneContent}>
                    {weeks.map((_, weekIndex) => {
                      const slotId = `${lane.id}-${weekIndex}`;
                      const slotTasks = getTasksForSlot(lane.id, weekIndex);
                      
                      return (
                        <Box
                          key={slotId}
                          className={`${classes.timelineSlot} ${dragOver === slotId ? classes.dragOver : ''}`}
                          onDragOver={(e) => handleDragOver(e, slotId)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, lane.id, weekIndex)}
                        >
                          {slotTasks.map(task => (
                            <Box
                              key={task.id}
                              className={classes.timelineCard}
                              draggable
                              onDragStart={() => handleDragStart(task)}
                              onDragEnd={handleDragEnd}
                              style={{ 
                                borderColor: getTypeColor(task.type),
                                borderLeft: `3px solid ${getTypeColor(task.type)}` 
                              }}
                            >
                              <Text size="xs" fw={500}>{task.title}</Text>
                            </Box>
                          ))}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Up Next Section */}
        <Box style={{ 
          flex: nowCollapsed ? '0 0 40px' : '0 0 30%', 
          overflow: 'hidden',
          transition: 'flex 0.3s ease'
        }}>
          <Card className={classes.nowSection} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {nowCollapsed ? (
              <Box style={{ 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center', 
                height: '100%',
                width: '100%',
                position: 'relative'
              }}>
                <ActionIcon 
                  size="sm" 
                  variant="subtle"
                  onClick={() => setNowCollapsed(!nowCollapsed)}
                  style={{ marginTop: 8, marginBottom: 16 }}
                >
                  <IconChevronLeft size={14} />
                </ActionIcon>
                <Box style={{ 
                  transform: 'rotate(-90deg) translateX(-50%)',
                  transformOrigin: 'left center',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  position: 'absolute',
                  top: '50%',
                  left: '50%'
                }}>
                  <Text size="sm" fw={600} c="dimmed">Up Next</Text>
                </Box>
              </Box>
            ) : (
              <>
                <Group justify="space-between" mb="md">
                  <Text size="lg" fw={700}>Up Next</Text>
                  <ActionIcon 
                    size="sm" 
                    variant="subtle"
                    onClick={() => setNowCollapsed(!nowCollapsed)}
                  >
                    <IconChevronRight size={14} />
                  </ActionIcon>
                </Group>
                <ScrollArea style={{ flex: 1 }}>
                  <Stack gap="sm">
                  {getPrioritizedTasks().map((task, index) => (
                    <Box
                      key={task.id}
                      onDragOver={(e) => handleDragOverPriority(e, index)}
                      onDrop={(e) => handleDropPriority(e, index)}
                      onDragLeave={() => setDragOverIndex(null)}
                      style={{ position: 'relative' }}
                    >
                      {dragOverIndex === index && (
                        <Box style={{
                          position: 'absolute',
                          top: -2,
                          left: 0,
                          right: 0,
                          height: 4,
                          background: 'var(--mantine-color-blue-4)',
                          borderRadius: 2
                        }} />
                      )}
                      <Card 
                        className={classes.nowTaskCard} 
                        withBorder
                        draggable
                        onDragStart={() => handleDragStart(task)}
                        onDragEnd={() => {
                          handleDragEnd();
                          setDragOverIndex(null);
                        }}
                        style={{ 
                          cursor: 'grab',
                          opacity: draggedTask?.id === task.id ? 0.5 : 1
                        }}
                      >
                        <Group justify="space-between" wrap="nowrap">
                          <Group gap="sm" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                            <Badge 
                              size="sm" 
                              variant="light" 
                              color={getTypeColor(task.type).replace('#', '')}
                              style={{ flexShrink: 0 }}
                            >
                              {task.type.charAt(0).toUpperCase() + task.type.slice(1)}
                            </Badge>
                            <Box style={{ flex: 1, minWidth: 0 }}>
                              <Text size="sm" fw={500} truncate>{task.title}</Text>
                              <Text size="xs" c="dimmed">{task.ticketId}</Text>
                            </Box>
                          </Group>
                          <Text size="lg" fw={700} c="dimmed" style={{ flexShrink: 0 }}>
                            {index + 1}
                          </Text>
                        </Group>
                      </Card>
                    </Box>
                  ))}
                  </Stack>
                </ScrollArea>
              </>
            )}
          </Card>
        </Box>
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
              <Select
                label="Lane"
                data={lanes.map(lane => ({
                  value: lane.id,
                  label: lane.label,
                }))}
                {...form.getInputProps('lane')}
              />
              
              <Select
                label="Week"
                data={weeks.map((week, index) => ({
                  value: index.toString(),
                  label: week,
                }))}
                {...form.getInputProps('week')}
                onChange={(value) => value && form.setFieldValue('week', parseInt(value))}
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