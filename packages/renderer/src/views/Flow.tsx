import { Box, SegmentedControl, Stack, Modal } from '@mantine/core';
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { IconLayoutKanban, IconGridDots, IconCalendar } from '@tabler/icons-react';
import { KanbanView } from '../components/flow/KanbanView';
import { EisenhowerView } from '../components/flow/EisenhowerView';
import { TimelineView } from '../components/flow/TimelineView';
import { TaskDetail } from '../components/flow/TaskDetail';
import { preferencesApi } from '../api/preferences.api';

export function Flow() {
  const { view } = useParams<{ view?: string }>();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<'kanban' | 'eisenhower' | 'timeline'>('kanban');
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [taskDetailModalOpen, setTaskDetailModalOpen] = useState(false);

  // Load preferences on mount
  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const preferences = await preferencesApi.load();
        if (!view && preferences.activeView) {
          // Navigate to saved view if no view is specified in URL
          navigate(`/flow/${preferences.activeView}`, { replace: true });
          setCurrentView(preferences.activeView);
        }
      } catch (error) {
        console.error('Failed to load preferences:', error);
      } finally {
        setPreferencesLoaded(true);
      }
    };
    
    loadPreferences();
  }, []);

  // Update currentView when URL changes
  useEffect(() => {
    if (view && ['kanban', 'eisenhower', 'timeline'].includes(view)) {
      setCurrentView(view as 'kanban' | 'eisenhower' | 'timeline');
    }
  }, [view]);

  // Default to kanban view if no view is specified and preferences are loaded
  useEffect(() => {
    if (!view && preferencesLoaded) {
      navigate('/flow/kanban', { replace: true });
    }
  }, [view, navigate, preferencesLoaded]);

  const handleViewChange = async (newView: 'kanban' | 'eisenhower' | 'timeline') => {
    setCurrentView(newView);
    navigate(`/flow/${newView}`);
    
    // Save the preference
    try {
      await preferencesApi.save({ activeView: newView });
    } catch (error) {
      console.error('Failed to save view preference:', error);
    }
  };
  
  const handleTaskSelect = (taskId: string) => {
    setSelectedTaskId(taskId);
    setTaskDetailModalOpen(true);
  };
  
  const handleTaskDetailClose = () => {
    setSelectedTaskId(null);
    setTaskDetailModalOpen(false);
  };
  
  const handleTaskDeleted = (taskId: string) => {
    setSelectedTaskId(null);
    setTaskDetailModalOpen(false);
  };

  const renderView = () => {
    switch (currentView) {
      case 'kanban':
        return <KanbanView onTaskSelect={handleTaskSelect} />;
      case 'eisenhower':
        return <EisenhowerView onTaskSelect={handleTaskSelect} />;
      case 'timeline':
        return <TimelineView onTaskSelect={handleTaskSelect} />;
      default:
        return <KanbanView onTaskSelect={handleTaskSelect} />;
    }
  };

  return (
    <>
      <Stack gap="md" style={{ height: '100%' }}>
        <Box px="md" pt="md">
          <SegmentedControl
            value={currentView}
            onChange={(value) => handleViewChange(value as 'kanban' | 'eisenhower' | 'timeline')}
            data={[
              {
                value: 'kanban',
                label: (
                  <Box style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <IconLayoutKanban size={16} stroke={1.5} />
                    <span>Kanban</span>
                  </Box>
                ),
              },
              {
                value: 'eisenhower',
                label: (
                  <Box style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <IconGridDots size={16} stroke={1.5} />
                    <span>Eisenhower</span>
                  </Box>
                ),
              },
              {
                value: 'timeline',
                label: (
                  <Box style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <IconCalendar size={16} stroke={1.5} />
                    <span>Timeline</span>
                  </Box>
                ),
              },
            ]}
            styles={{
              root: {
                backgroundColor: 'var(--app-bg-secondary)',
                maxWidth: '400px',
              },
            }}
          />
        </Box>
        <Box style={{ flex: 1, overflow: 'hidden' }}>
          {renderView()}
        </Box>
      </Stack>
      
      <Modal
        opened={taskDetailModalOpen}
        onClose={handleTaskDetailClose}
        size="lg"
        title="Task Details"
      >
        <TaskDetail 
          taskId={selectedTaskId}
          onClose={handleTaskDetailClose}
          onTaskDeleted={handleTaskDeleted}
        />
      </Modal>
    </>
  );
}