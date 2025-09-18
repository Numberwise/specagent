import { Box, Text, UnstyledButton, Group, Stack, Badge, Collapse, ActionIcon, Menu, Modal, TextInput, Button } from '@mantine/core';
import { IconChevronRight, IconChevronDown, IconCompass, IconFileText, IconFolder, IconFile, IconBulb, IconPackage, IconPlus, IconAlertCircle, IconGavel, IconArchive } from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { useForm } from '@mantine/form';
import { tasksApi } from '../api/tasks.api';
import { notifications } from '@mantine/notifications';
import classes from './ProductSidebar.module.css';

interface HierarchyNode {
  id: string;
  type: 'northstar' | 'prd' | 'theme' | 'feature' | 'story';
  title: string;
  subtitle?: string;
  alignment?: number;
  children?: HierarchyNode[];
  parentId?: string;
}

interface HierarchyItemProps {
  node: HierarchyNode;
  level?: number;
  onSelect: (node: HierarchyNode) => void;
  selectedId: string | null;
  onNodesChange?: () => void;
}

function HierarchyItem({ node, level = 0, onSelect, selectedId, onNodesChange }: HierarchyItemProps) {
  const [expanded, setExpanded] = useState(level < 3);
  const [menuOpened, setMenuOpened] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [children, setChildren] = useState<HierarchyNode[]>(node.children || []);

  const form = useForm({
    initialValues: {
      title: '',
    },
    validate: {
      title: (value) => value.trim() ? null : 'Title is required',
    },
  });

  const canAddChild = () => {
    switch (node.type) {
      case 'northstar': return 'PRD';
      case 'prd': return 'Theme';
      case 'theme': return 'Feature';
      case 'feature': return 'Story';
      default: return null;
    }
  };

  const getChildType = (): HierarchyNode['type'] => {
    switch (node.type) {
      case 'northstar': return 'prd';
      case 'prd': return 'theme';
      case 'theme': return 'feature';
      case 'feature': return 'story';
      default: return 'story';
    }
  };

  const handleAddChild = async () => {
    console.log('handleAddChild called with form values:', form.values);
    const childType = getChildType();
    
    try {
      // Generate a unique ID that will be used consistently
      const newNodeId = `${node.id}-${Date.now()}`;
      
      console.log('Creating task with:', {
        title: form.values.title,
        nodeId: newNodeId,
        childType,
        parentId: node.id
      });
      
      // Create a new task in the database
      const newTask = await tasksApi.create({
        title: form.values.title,
        type: 'feature', // All hierarchy items map to 'feature' task type
        projectId: 'default',
        metadata: JSON.stringify({
          nodeId: newNodeId, // Use the same ID
          nodeType: childType,
          parentNodeId: node.id,
        }),
      });

      // Call onNodesChange to reload the hierarchy from database
      // This ensures consistency between local and database state
      if (onNodesChange) {
        onNodesChange();
      }
      
      setExpanded(true);
      
      notifications.show({
        title: 'Success',
        message: `${canAddChild()} created successfully`,
        color: 'green',
      });
      
      form.reset();
      setCreateModalOpen(false);
      setMenuOpened(false);
    } catch (error) {
      console.error('Failed to create child:', error);
      notifications.show({
        title: 'Error',
        message: `Failed to create ${canAddChild()}`,
        color: 'red',
      });
    }
  };

  const getIcon = () => {
    // Special icons for specific sections
    if (node.id === 'user-documentation') return <IconFileText size={18} />;
    if (node.id === 'technical-documentation') return <IconFileText size={18} />;
    if (node.id === 'readme') return <IconFile size={18} />;
    if (node.id === 'team-knowledge') return <IconBulb size={18} />;
    if (node.id === 'constitutions') return <IconGavel size={18} />;
    if (node.id === 'adrs') return <IconArchive size={18} />;
    if (node.id === 'dependency-docs') return <IconPackage size={18} />;
    if (node.id === 'meeting-notes') return <IconFileText size={18} />;
    if (node.id === 'business-decisions') return <IconBulb size={18} />;
    
    switch (node.type) {
      case 'northstar': return <IconCompass size={18} />;
      case 'prd': return <IconFileText size={18} />;
      case 'theme': return <IconBulb size={18} />;
      case 'feature': return <IconPackage size={16} />;
      case 'story': return <IconFile size={14} />;
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'PRD': return <IconFileText size={16} />;
      case 'Theme': return <IconBulb size={16} />;
      case 'Feature': return <IconPackage size={16} />;
      case 'Story': return <IconFile size={16} />;
      default: return null;
    }
  };

  return (
    <>
      <Box className={classes.hierarchyItem} style={{ display: 'block', width: '100%' }}>
        <Box
          className={`${classes.hierarchyNode} ${selectedId === node.id ? classes.selected : ''}`}
          data-level={level}
          style={{ display: 'flex', alignItems: 'center', position: 'relative' }}
        >
          {(children.length > 0 || node.children) && (
            <UnstyledButton
              className={classes.expandIcon}
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              style={{ padding: '4px', marginRight: '4px' }}
            >
              {expanded ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
            </UnstyledButton>
          )}
          <UnstyledButton
            style={{ flex: 1, display: 'flex', alignItems: 'center', textAlign: 'left' }}
            onClick={() => onSelect(node)}
          >
            <Box className={classes.nodeIcon}>{getIcon()}</Box>
            <Box className={classes.nodeContent} style={{ flex: 1 }}>
              <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box style={{ minWidth: 0, flex: 1 }}>
                  <Text size="sm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{node.title}</Text>
                </Box>
              </Box>
            </Box>
          </UnstyledButton>
          {canAddChild() && (
            <Menu 
              shadow="md" 
              width={200}
              opened={menuOpened}
              onChange={setMenuOpened}
              position="bottom-end"
            >
              <Menu.Target>
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.addButton}
                  data-menu-opened={menuOpened}
                  onClick={(e) => e.stopPropagation()}
                >
                  <IconPlus size={14} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item
                  leftSection={getIconForType(canAddChild() || 'feature')}
                  onClick={() => {
                    setCreateModalOpen(true);
                    setMenuOpened(false);
                  }}
                >
                  Add {canAddChild()}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          )}
        </Box>

        {(children.length > 0 || node.children) && (
          <Collapse in={expanded}>
            <Box className={classes.childrenContainer}>
              {(children.length > 0 ? children : node.children)?.map(child => (
                <HierarchyItem 
                  key={child.id} 
                  node={child} 
                  level={level + 1} 
                  onSelect={onSelect}
                  selectedId={selectedId}
                  onNodesChange={onNodesChange}
                />
              ))}
            </Box>
          </Collapse>
        )}
      </Box>

      {/* Create Modal */}
      <Modal
        opened={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          form.reset();
        }}
        title={`Create New ${canAddChild()}`}
        size="sm"
      >
        <form onSubmit={form.onSubmit(handleAddChild)}>
          <Stack>
            <TextInput
              label="Title"
              placeholder={`Enter ${canAddChild()} title`}
              required
              autoFocus
              {...form.getInputProps('title')}
            />
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={() => setCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

interface ProductSidebarConnectedProps {
  onNodeSelect: (node: HierarchyNode) => void;
  selectedNodeId: string | null;
}

export function ProductSidebarConnected({ onNodeSelect, selectedNodeId }: ProductSidebarConnectedProps) {
  const [hierarchyData, setHierarchyData] = useState<HierarchyNode>({
    id: 'northstar',
    type: 'northstar',
    title: 'North Star',
    children: [],
  });

  const [documentationData] = useState({
    userDocs: {
      id: 'user-documentation',
      type: 'northstar' as const,
      title: 'User Documentation',
      children: [
        {
          id: 'readme',
          type: 'theme' as const,
          title: 'Readme',
          children: [],
        },
        {
          id: 'team-knowledge',
          type: 'theme' as const,
          title: 'Team Knowledge',
          children: [],
        }
      ]
    },
    techDocs: {
      id: 'technical-documentation',
      type: 'northstar' as const,
      title: 'Technical Documentation',
      children: [
        {
          id: 'constitutions',
          type: 'theme' as const,
          title: 'Constitution',
          children: [],
        },
        {
          id: 'adrs',
          type: 'theme' as const,
          title: 'ADRs',
          children: [],
        },
        {
          id: 'dependency-docs',
          type: 'theme' as const,
          title: 'Dependency Docs',
          children: [],
        }
      ]
    }
  });

  // Load hierarchy from database on mount
  useEffect(() => {
    loadHierarchy();
  }, []);

  const loadHierarchy = async () => {
    try {
      const tasks = await tasksApi.list();
      
      // Build hierarchy from tasks
      const hierarchyMap = new Map<string, HierarchyNode>();
      const rootChildren: HierarchyNode[] = [];

      // First pass: create all nodes
      tasks.forEach(task => {
        try {
          const metadata = JSON.parse(task.metadata || '{}');
          if (metadata.nodeId && metadata.nodeType) {
            const node: HierarchyNode = {
              id: metadata.nodeId,
              type: metadata.nodeType,
              title: task.title,
              subtitle: task.description,
              children: [],
              parentId: metadata.parentNodeId,
            };
            hierarchyMap.set(metadata.nodeId, node);
          }
        } catch (e) {
          // Skip invalid metadata
        }
      });

      // Second pass: build hierarchy
      hierarchyMap.forEach(node => {
        if (node.parentId && hierarchyMap.has(node.parentId)) {
          const parent = hierarchyMap.get(node.parentId);
          if (parent && parent.children) {
            parent.children.push(node);
          }
        } else if (!node.parentId) {
          rootChildren.push(node);
        }
      });

      // Update hierarchy data
      setHierarchyData({
        id: 'northstar',
        type: 'northstar',
        title: 'North Star',
        children: rootChildren.filter(n => n.type === 'prd'),
      });
    } catch (error) {
      console.error('Failed to load hierarchy:', error);
    }
  };

  return (
    <Box className={classes.container}>
      <Box className={classes.section}>
        <Text className={classes.sectionTitle}>Strategy Cascade</Text>
        <Stack gap={4}>
          <HierarchyItem 
            node={hierarchyData} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
            onNodesChange={loadHierarchy}
          />
        </Stack>
      </Box>

      <Box className={classes.section}>
        <Text className={classes.sectionTitle}>Documentation</Text>
        <Stack gap={4}>
          <HierarchyItem 
            node={documentationData.userDocs} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
          />
          <HierarchyItem 
            node={documentationData.techDocs} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
          />
        </Stack>
      </Box>
    </Box>
  );
}