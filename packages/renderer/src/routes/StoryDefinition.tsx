import { Box, Card, Grid, TextInput, Textarea, Stack, SegmentedControl, Paper, Text, Group, Badge, ActionIcon, Modal } from '@mantine/core';
import { IconX, IconMaximize } from '@tabler/icons-react';
import { useState } from 'react';
import { FileExplorer } from '../components/FileExplorer';
import { ProductContent } from '../components/ProductContent';
import { useSelectedNode } from '../contexts/SelectedNodeContext';
import classes from './StoryDefinition.module.css';

export function StoryDefinition() {
  const { selectedNode } = useSelectedNode();

  if (selectedNode) {
    return <ProductContent selectedNode={selectedNode} />;
  }
  const [view, setView] = useState('constraints');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalField, setModalField] = useState<{ title: string; value: string; field: string } | null>(null);

  const [formData, setFormData] = useState({
    userStory: "As a project manager, I want a visual health indicator for all my projects so that I can quickly identify which projects need immediate attention without diving into individual project details.",
    successMetrics: "25% reduction in project page visits for status checking, <2s load time, 90% user satisfaction",
    businessContext: "This widget appears on the main dashboard and provides at-a-glance project health across all managed projects. It reduces the need to navigate between project pages for status checking, supporting our north star of eliminating context switching.",
    acceptanceCriteria: "GIVEN I am a project manager on the dashboard\nWHEN I view my project health widget\nTHEN I see color-coded status indicators for all projects\nAND I can identify at-risk projects within 3 seconds"
  });

  const hardConstraints = [
    'Must use React 18+ for frontend',
    'Must use PostgreSQL for data storage',
    'Must follow existing API patterns',
    'Must pass security scan',
    'Must include unit tests (80% coverage)',
    'Must support mobile responsiveness'
  ];

  const creativeConstraints = [
    'Algorithm for health calculation',
    'Visual design and animations',
    'Performance optimization strategy',
    'Caching implementation approach',
    'User interaction patterns',
    'Error handling and edge cases'
  ];

  const openModal = (title: string, value: string, field: string) => {
    setModalField({ title, value, field });
    setModalOpen(true);
  };

  const handleModalSave = (newValue: string) => {
    if (modalField) {
      setFormData(prev => ({ ...prev, [modalField.field]: newValue }));
    }
    setModalOpen(false);
  };

  return (
    <Stack gap="md" className={classes.container}>
      {/* Story Definition Form */}
      <Card className={classes.userStoryCard}>
        {selectedFile ? (
          <>
            <Group justify="space-between" mb="md">
              <Text fw={600}>{selectedFile}</Text>
              <Group>
                <Badge size="sm" variant="filled" color="blue">C</Badge>
                <ActionIcon
                  variant="subtle"
                  onClick={() => setSelectedFile(null)}
                  size="sm"
                >
                  <IconX size={16} />
                </ActionIcon>
              </Group>
            </Group>
            <Box className={classes.fileContent} style={{ height: 'calc(100% - 50px)' }}>
              <Text ff="monospace" size="sm">
                {`// ${selectedFile}\n// File content preview...`}
              </Text>
            </Box>
          </>
        ) : (
          <Stack gap="md" style={{ height: '100%' }}>
            <Box className={classes.storyRow}>
              <Text size="sm" fw={600} className={classes.storyLabel}>User Story</Text>
              <Box className={classes.storyField}>
                <Textarea
                  value={formData.userStory}
                  onChange={(e) => setFormData(prev => ({ ...prev, userStory: e.currentTarget.value }))}
                  minRows={2}
                  maxRows={3}
                  styles={{ input: { cursor: 'pointer' } }}
                  onClick={() => openModal('User Story', formData.userStory, 'userStory')}
                />
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.expandIcon}
                  onClick={() => openModal('User Story', formData.userStory, 'userStory')}
                >
                  <IconMaximize size={16} />
                </ActionIcon>
              </Box>
            </Box>

            <Box className={classes.storyRow}>
              <Text size="sm" fw={600} className={classes.storyLabel}>Success Metrics</Text>
              <Box className={classes.storyField}>
                <TextInput
                  value={formData.successMetrics}
                  onChange={(e) => setFormData(prev => ({ ...prev, successMetrics: e.currentTarget.value }))}
                  styles={{ input: { cursor: 'pointer' } }}
                  onClick={() => openModal('Success Metrics', formData.successMetrics, 'successMetrics')}
                />
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.expandIcon}
                  onClick={() => openModal('Success Metrics', formData.successMetrics, 'successMetrics')}
                >
                  <IconMaximize size={16} />
                </ActionIcon>
              </Box>
            </Box>

            <Box className={classes.storyRow}>
              <Text size="sm" fw={600} className={classes.storyLabel}>Business Context</Text>
              <Box className={classes.storyField}>
                <Textarea
                  value={formData.businessContext}
                  onChange={(e) => setFormData(prev => ({ ...prev, businessContext: e.currentTarget.value }))}
                  minRows={2}
                  maxRows={3}
                  styles={{ input: { cursor: 'pointer' } }}
                  onClick={() => openModal('Business Context', formData.businessContext, 'businessContext')}
                />
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.expandIcon}
                  onClick={() => openModal('Business Context', formData.businessContext, 'businessContext')}
                >
                  <IconMaximize size={16} />
                </ActionIcon>
              </Box>
            </Box>

            <Box className={classes.storyRow}>
              <Text size="sm" fw={600} className={classes.storyLabel}>Acceptance Criteria</Text>
              <Box className={classes.storyField}>
                <Textarea
                  value={formData.acceptanceCriteria}
                  onChange={(e) => setFormData(prev => ({ ...prev, acceptanceCriteria: e.currentTarget.value }))}
                  minRows={2}
                  maxRows={3}
                  styles={{ input: { cursor: 'pointer' } }}
                  onClick={() => openModal('Acceptance Criteria', formData.acceptanceCriteria, 'acceptanceCriteria')}
                />
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.expandIcon}
                  onClick={() => openModal('Acceptance Criteria', formData.acceptanceCriteria, 'acceptanceCriteria')}
                >
                  <IconMaximize size={16} />
                </ActionIcon>
              </Box>
            </Box>
          </Stack>
        )}
      </Card>

      {/* Main Area */}
      <Box className={classes.mainArea}>
        <SegmentedControl
          value={view}
          onChange={setView}
          data={[
            { label: 'Constraints', value: 'constraints' },
            { label: 'File Explorer', value: 'files' }
          ]}
          className={classes.viewSwitcher}
        />

        {view === 'constraints' ? (
          <Grid>
            <Grid.Col span={6}>
              <Card className={classes.constraintCard}>
                <Text className={`${classes.constraintTitle} ${classes.hard}`}>
                  Hard Constraints (Disqualification)
                </Text>
                <Stack gap={4}>
                  {hardConstraints.map((constraint, index) => (
                    <Box key={index} className={classes.constraintItem}>
                      • {constraint}
                    </Box>
                  ))}
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={6}>
              <Card className={classes.constraintCard}>
                <Text className={`${classes.constraintTitle} ${classes.creative}`}>
                  Creative Freedom Zone (Competition)
                </Text>
                <Stack gap={4}>
                  {creativeConstraints.map((constraint, index) => (
                    <Box key={index} className={classes.constraintItem}>
                      • {constraint}
                    </Box>
                  ))}
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>
        ) : (
          <Card>
            <FileExplorer onFileSelect={setSelectedFile} />
          </Card>
        )}
      </Box>

      {/* Modal for expanded editing */}
      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalField?.title}
        size="lg"
      >
        {modalField && (
          <Stack>
            <Textarea
              value={modalField.value}
              onChange={(e) => setModalField({ ...modalField, value: e.currentTarget.value })}
              minRows={10}
              maxRows={20}
              autosize
            />
            <Group justify="flex-end">
              <ActionIcon
                variant="default"
                onClick={() => setModalOpen(false)}
              >
                <IconX size={18} />
              </ActionIcon>
              <ActionIcon
                variant="filled"
                color="blue"
                onClick={() => handleModalSave(modalField.value)}
              >
                ✓
              </ActionIcon>
            </Group>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
