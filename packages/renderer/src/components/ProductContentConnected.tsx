import { Box, Card, Text, TextInput, Textarea, Stack, Grid, Badge, Group, Progress, Table, Select, SegmentedControl, NumberInput, Checkbox, Loader } from '@mantine/core';
import { IconCheck, IconAlertTriangle, IconTarget, IconUsers, IconCalendar, IconTrendingUp } from '@tabler/icons-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { DocumentWithAI } from './DocumentWithAI';
import { tasksApi, type Task } from '../api/tasks.api';
import { notifications } from '@mantine/notifications';
import { useForm } from '@mantine/form';
import { useDebouncedValue } from '@mantine/hooks';
import classes from './ProductContent.module.css';

interface ProductContentProps {
  selectedNode: any;
}

// Helper to get task type from hierarchy node type
const getTaskType = (nodeType: string): Task['type'] => {
  switch (nodeType) {
    case 'northstar':
    case 'prd':
    case 'theme':
      return 'feature';
    case 'feature':
    case 'story':
      return 'feature';
    default:
      return 'other';
  }
};

export function ProductContentConnected({ selectedNode }: ProductContentProps) {
  const [existingTask, setExistingTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const form = useForm({
    initialValues: {
      title: '',
      description: '',
      metadata: {} as any,
    },
  });

  // Create debounced form values
  const [debouncedFormValues] = useDebouncedValue(form.values, 500);

  // Load existing task when selected node changes
  useEffect(() => {
    if (selectedNode) {
      loadExistingTask();
    }
  }, [selectedNode?.id]);

  const loadExistingTask = async () => {
    if (!selectedNode) return;
    
    try {
      setLoading(true);
      // Search for a task with matching metadata nodeId
      const tasks = await tasksApi.list();
      const found = tasks.find(t => {
        try {
          const metadata = JSON.parse(t.metadata || '{}');
          return metadata.nodeId === selectedNode.id;
        } catch {
          return false;
        }
      });
      
      if (found) {
        setExistingTask(found);
        const metadata = JSON.parse(found.metadata || '{}');
        form.setValues({
          title: found.title,
          description: found.description || '',
          metadata: metadata.formData || {},
        });
      } else {
        // Initialize with node data
        form.setValues({
          title: selectedNode.title || '',
          description: selectedNode.subtitle || '',
          metadata: {},
        });
      }
    } catch (error) {
      console.error('Failed to load task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = useCallback(async (showNotification = true) => {
    if (!selectedNode) return;
    
    try {
      setSaving(true);
      
      const taskData = {
        title: form.values.title || selectedNode.title,
        description: form.values.description,
        type: getTaskType(selectedNode.type),
        status: 'todo' as const,
        priority: 'medium' as const,
        points: 1,
        metadata: JSON.stringify({
          nodeId: selectedNode.id,
          nodeType: selectedNode.type,
          formData: form.values.metadata,
        }),
      };
      
      if (existingTask) {
        // Update existing task
        await tasksApi.update(existingTask.id, taskData);
        if (showNotification) {
          notifications.show({
            title: 'Success',
            message: 'Content saved automatically',
            color: 'green',
            icon: <IconCheck size={16} />,
          });
        }
      } else {
        // Create new task
        const created = await tasksApi.create({
          ...taskData,
          projectId: 'default', // Using default project for now
        });
        setExistingTask(created);
        if (showNotification) {
          notifications.show({
            title: 'Success',
            message: 'Content saved automatically',
            color: 'green',
            icon: <IconCheck size={16} />,
          });
        }
      }
    } catch (error) {
      console.error('Failed to save:', error);
      notifications.show({
        title: 'Error',
        message: 'Failed to save content',
        color: 'red',
      });
    } finally {
      setSaving(false);
    }
  }, [selectedNode, form.values, existingTask]);

  // Autosave effect
  useEffect(() => {
    // Skip initial render and when no node is selected
    if (!selectedNode || loading) return;
    
    // Clear any existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Set a new timeout for autosave
    saveTimeoutRef.current = setTimeout(() => {
      handleSave(false); // Don't show notification for autosave
    }, 100); // Save quickly after debounced value changes
    
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [debouncedFormValues, handleSave, selectedNode, loading]);

  if (!selectedNode) {
    return (
      <Box className={classes.emptyState}>
        <Text size="lg" c="dimmed" ta="center">
          Select an item from the strategy cascade to begin
        </Text>
      </Box>
    );
  }

  // Render different content based on node type
  const renderContent = () => {
    switch (selectedNode.type) {
      case 'northstar':
        return (
          <DocumentWithAI documentType="northstar" currentData={selectedNode}>
            <NorthStarContent 
              node={selectedNode} 
              form={form}
              saving={saving}
            />
          </DocumentWithAI>
        );
      case 'prd':
        return (
          <DocumentWithAI documentType="prd" currentData={selectedNode}>
            <PRDContent 
              node={selectedNode} 
              form={form}
              saving={saving}
            />
          </DocumentWithAI>
        );
      case 'theme':
        return (
          <DocumentWithAI documentType="theme" currentData={selectedNode}>
            <ThemeContent 
              node={selectedNode} 
              form={form}
              saving={saving}
            />
          </DocumentWithAI>
        );
      case 'feature':
        return (
          <DocumentWithAI documentType="feature" currentData={selectedNode}>
            <FeatureContent 
              node={selectedNode} 
              form={form}
              saving={saving}
            />
          </DocumentWithAI>
        );
      case 'story':
        return (
          <DocumentWithAI documentType="story" currentData={selectedNode}>
            <StoryContent 
              node={selectedNode} 
              form={form}
              saving={saving}
            />
          </DocumentWithAI>
        );
      default:
        return null;
    }
  };

  return loading ? (
    <Box style={{ padding: '20px', textAlign: 'center' }}>
      <Text>Loading...</Text>
    </Box>
  ) : (
    renderContent()
  );
}

function NorthStarContent({ node, form, saving }: { node: any; form: any; saving: boolean }) {
  const [inputMetrics, setInputMetrics] = useState([
    { metric: 'Activation Rate', definition: '% of users who complete onboarding', importance: 'Converts signups into value' },
    { metric: 'Retention Rate', definition: '% of users who return after 30 days', importance: 'Ensures long-term growth' },
    { metric: 'Revenue per User', definition: 'Average revenue per customer per month', importance: 'Links usage to financial sustainability' }
  ]);

  // Update form metadata when input metrics change
  useEffect(() => {
    form.setFieldValue('metadata.inputMetrics', inputMetrics);
  }, [inputMetrics]);

  return (
    <Stack gap="md" className={classes.container}>
      {/* Autosave indicator */}
      {saving && (
        <Group justify="flex-end">
          <Badge color="blue" variant="dot">
            <Group gap={5}>
              <Loader size={12} />
              <Text size="xs">Saving...</Text>
            </Group>
          </Badge>
        </Group>
      )}

      {/* Section 1: Purpose & Context */}
      <Card>
        <Text className={classes.cardTitle}>1. Purpose & Context</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Why this document exists"
            placeholder="Briefly explain why your team/company needs a North Star"
            minRows={2}
            {...form.getInputProps('metadata.purposeContext.whyExists')}
          />
          <Textarea
            label="Company Mission/Vision"
            placeholder="Insert your company's mission and vision statement"
            minRows={2}
            {...form.getInputProps('metadata.purposeContext.missionVision')}
          />
        </Stack>
      </Card>

      {/* Section 2: North Star Statement */}
      <Card>
        <Text className={classes.cardTitle}>2. North Star Statement</Text>
        <Stack gap="md" mt="md">
          <Box className={classes.northStarBox}>
            <IconTarget size={24} color="var(--app-accent)" />
            <Textarea
              label="Our North Star is"
              placeholder="Insert metric/outcome here (e.g., 'Weekly Active Teams collaborating on projects')"
              minRows={2}
              styles={{ input: { fontWeight: 600, fontSize: '16px' } }}
              {...form.getInputProps('title')}
            />
          </Box>
          <Textarea
            label="This metric represents value because"
            placeholder="• Reason 1\n• Reason 2\n• Reason 3"
            minRows={4}
            {...form.getInputProps('description')}
          />
        </Stack>
      </Card>

      {/* Section 3: Definition of Success */}
      <Card>
        <Text className={classes.cardTitle}>3. Definition of Success</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="If we achieve our North Star, success will look like"
            placeholder="• Quantitative goal (e.g., 1M active users within 3 years)\n• Qualitative outcome (e.g., recognized as #1 solution)\n• Time horizon: 3-5 years"
            minRows={4}
            {...form.getInputProps('metadata.success.definition')}
          />
          <Grid>
            <Grid.Col span={6}>
              <NumberInput
                label="Target Value"
                placeholder="1000000"
                thousandSeparator=","
                {...form.getInputProps('metadata.success.targetValue')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <Select
                label="Time Horizon"
                data={['1 year', '2 years', '3 years', '5 years']}
                defaultValue="3 years"
                {...form.getInputProps('metadata.success.timeHorizon')}
              />
            </Grid.Col>
          </Grid>
        </Stack>
      </Card>

      {/* Section 4: Inputs & Drivers */}
      <Card>
        <Text className={classes.cardTitle}>4. Inputs & Drivers</Text>
        <Text size="sm" c="dimmed" mt="xs">The following input metrics drive our North Star forward:</Text>
        <Table mt="md">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Input Metric</Table.Th>
              <Table.Th>Definition</Table.Th>
              <Table.Th>Why it Matters</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {inputMetrics.map((item, index) => (
              <Table.Tr key={index}>
                <Table.Td>
                  <TextInput
                    value={item.metric}
                    onChange={(e) => {
                      const updated = [...inputMetrics];
                      updated[index].metric = e.currentTarget.value;
                      setInputMetrics(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.definition}
                    onChange={(e) => {
                      const updated = [...inputMetrics];
                      updated[index].definition = e.currentTarget.value;
                      setInputMetrics(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
                <Table.Td>
                  <TextInput
                    value={item.importance}
                    onChange={(e) => {
                      const updated = [...inputMetrics];
                      updated[index].importance = e.currentTarget.value;
                      setInputMetrics(updated);
                    }}
                    variant="unstyled"
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>

      {/* Section 5: Strategic Principles */}
      <Card>
        <Text className={classes.cardTitle}>5. Strategic Principles</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="To guide prioritization and trade-offs, we follow these principles"
            placeholder="1. Prioritize long-term engagement over short-term growth\n2. User experience always comes first\n3. Build for scale from day one"
            minRows={5}
            {...form.getInputProps('metadata.strategicPrinciples')}
          />
        </Stack>
      </Card>

      {/* Section 6: Implications for Teams */}
      <Card>
        <Text className={classes.cardTitle}>6. Implications for Teams</Text>
        <Stack gap="md" mt="md">
          <Textarea 
            label="Product" 
            placeholder="Example initiatives aligned to North Star" 
            minRows={2} 
            {...form.getInputProps('metadata.teamImplications.product')}
          />
          <Textarea 
            label="Marketing" 
            placeholder="Campaigns or positioning aligned to North Star" 
            minRows={2} 
            {...form.getInputProps('metadata.teamImplications.marketing')}
          />
          <Textarea 
            label="Sales" 
            placeholder="Targets or strategies tied to North Star" 
            minRows={2} 
            {...form.getInputProps('metadata.teamImplications.sales')}
          />
          <Textarea 
            label="Operations" 
            placeholder="Process improvements supporting North Star" 
            minRows={2} 
            {...form.getInputProps('metadata.teamImplications.operations')}
          />
        </Stack>
      </Card>

      {/* Section 7: Measurement & Tracking */}
      <Card>
        <Text className={classes.cardTitle}>7. Measurement & Tracking</Text>
        <Stack gap="md" mt="md">
          <Grid>
            <Grid.Col span={4}>
              <TextInput 
                label="Owner" 
                placeholder="Who is responsible for tracking/reporting" 
                {...form.getInputProps('metadata.measurement.owner')}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <Select
                label="Cadence"
                data={['Daily', 'Weekly', 'Bi-weekly', 'Monthly', 'Quarterly']}
                defaultValue="Weekly"
                {...form.getInputProps('metadata.measurement.cadence')}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <TextInput 
                label="Tools" 
                placeholder="Dashboards, analytics platforms" 
                {...form.getInputProps('metadata.measurement.tools')}
              />
            </Grid.Col>
          </Grid>
        </Stack>
      </Card>
    </Stack>
  );
}

// Simplified versions of other content components
function PRDContent({ node, form, saving }: { node: any; form: any; saving: boolean }) {
  return (
    <Stack gap="md" className={classes.container}>
      {/* Autosave indicator */}
      {saving && (
        <Group justify="flex-end">
          <Badge color="blue" variant="dot">
            <Group gap={5}>
              <Loader size={12} />
              <Text size="xs">Saving...</Text>
            </Group>
          </Badge>
        </Group>
      )}

      <Card>
        <Text className={classes.cardTitle}>1. Overview</Text>
        <Stack gap="md" mt="md">
          <TextInput 
            label="Product/Feature Name" 
            {...form.getInputProps('title')}
          />
          <Textarea
            label="Purpose"
            placeholder="Brief summary of what this PRD covers, why the product/feature is needed, and who it is for."
            minRows={3}
            {...form.getInputProps('description')}
          />
        </Stack>
      </Card>

      <Card>
        <Text className={classes.cardTitle}>2. Goals</Text>
        <Stack gap="md" mt="md">
          <Textarea
            label="Goals"
            placeholder="• Goal 1: measurable outcome\n• Goal 2\n• Goal 3"
            minRows={4}
            {...form.getInputProps('metadata.goals')}
          />
        </Stack>
      </Card>
    </Stack>
  );
}

function ThemeContent({ node, form, saving }: { node: any; form: any; saving: boolean }) {
  return (
    <Stack gap="md" className={classes.container}>
      {saving && (
        <Group justify="flex-end">
          <Badge color="blue" variant="dot">
            <Group gap={5}>
              <Loader size={12} />
              <Text size="xs">Saving...</Text>
            </Group>
          </Badge>
        </Group>
      )}

      <Card>
        <Text className={classes.cardTitle}>1. Overview</Text>
        <Stack gap="md" mt="md">
          <TextInput 
            label="Theme/Epic Name" 
            {...form.getInputProps('title')}
          />
          <Textarea
            label="Summary"
            placeholder="One or two sentences that capture the purpose and scope of this theme/epic."
            minRows={2}
            {...form.getInputProps('description')}
          />
        </Stack>
      </Card>
    </Stack>
  );
}

function FeatureContent({ node, form, saving }: { node: any; form: any; saving: boolean }) {
  return (
    <Stack gap="md" className={classes.container}>
      {saving && (
        <Group justify="flex-end">
          <Badge color="blue" variant="dot">
            <Group gap={5}>
              <Loader size={12} />
              <Text size="xs">Saving...</Text>
            </Group>
          </Badge>
        </Group>
      )}

      <Card>
        <Text className={classes.cardTitle}>1. Overview</Text>
        <Stack gap="md" mt="md">
          <TextInput 
            label="Feature Name" 
            {...form.getInputProps('title')}
          />
          <Textarea
            label="Summary"
            placeholder="One or two sentences that capture the purpose of this feature."
            minRows={2}
            {...form.getInputProps('description')}
          />
        </Stack>
      </Card>
    </Stack>
  );
}

function StoryContent({ node, form, saving }: { node: any; form: any; saving: boolean }) {
  return (
    <Stack gap="md" className={classes.container}>
      {saving && (
        <Group justify="flex-end">
          <Badge color="blue" variant="dot">
            <Group gap={5}>
              <Loader size={12} />
              <Text size="xs">Saving...</Text>
            </Group>
          </Badge>
        </Group>
      )}

      <Card>
        <Text className={classes.cardTitle}>1. Story Overview</Text>
        <Stack gap="md" mt="md">
          <TextInput 
            label="Story Title" 
            {...form.getInputProps('title')}
          />
          <Textarea
            label="User Story"
            placeholder="As a [persona], I want [capability], so that [benefit]."
            minRows={2}
            styles={{ input: { fontStyle: 'italic', fontSize: '16px' } }}
            {...form.getInputProps('description')}
          />
        </Stack>
      </Card>
    </Stack>
  );
}