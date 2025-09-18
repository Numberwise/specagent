import { Box, Text, UnstyledButton, Group, Stack, Badge, Collapse, ActionIcon, Menu } from '@mantine/core';
import { IconChevronRight, IconChevronDown, IconBug, IconRefresh, IconClock, IconPlus, IconAlertTriangle, IconCode } from '@tabler/icons-react';
import { useState } from 'react';
import classes from './ProductSidebar.module.css'; // Reuse the same styles

interface TechnicalNode {
  id: string;
  type: 'category' | 'item';
  title: string;
  subtitle?: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
  effort?: string;
  children?: TechnicalNode[];
}

const technicalData: TechnicalNode = {
  id: 'technical-root',
  type: 'category',
  title: 'Technical Health',
  children: [
    {
      id: 'bugs',
      type: 'category',
      title: 'Bugs',
      children: [
        {
          id: 'bug-1',
          type: 'item',
          title: 'Memory leak in dashboard',
          severity: 'critical'
        },
        {
          id: 'bug-2',
          type: 'item',
          title: 'Incorrect date formatting',
          severity: 'medium'
        },
        {
          id: 'bug-3',
          type: 'item',
          title: 'Search filters not persisting',
          severity: 'low'
        }
      ]
    },
    {
      id: 'refactors',
      type: 'category',
      title: 'Refactors',
      children: [
        {
          id: 'refactor-1',
          type: 'item',
          title: 'Extract authentication logic',
          severity: 'high'
        },
        {
          id: 'refactor-2',
          type: 'item',
          title: 'Migrate to TypeScript strict mode',
          severity: 'medium'
        },
        {
          id: 'refactor-3',
          type: 'item',
          title: 'Consolidate API endpoints',
          severity: 'medium'
        },
        {
          id: 'refactor-4',
          type: 'item',
          title: 'Update component library',
          severity: 'low'
        },
        {
          id: 'refactor-5',
          type: 'item',
          title: 'Optimize bundle size',
          severity: 'medium'
        }
      ]
    },
    {
      id: 'tech-debt',
      type: 'category',
      title: 'Tech Debt',
      children: [
        {
          id: 'debt-1',
          type: 'item',
          title: 'Legacy jQuery components',
          severity: 'high'
        },
        {
          id: 'debt-2',
          type: 'item',
          title: 'Missing test coverage',
          severity: 'critical'
        },
        {
          id: 'debt-3',
          type: 'item',
          title: 'Outdated documentation',
          severity: 'medium'
        },
        {
          id: 'debt-4',
          type: 'item',
          title: 'Hardcoded configurations',
          severity: 'medium'
        }
      ]
    }
  ]
};

interface TechnicalItemProps {
  node: TechnicalNode;
  level?: number;
  onSelect: (node: TechnicalNode) => void;
  selectedId: string | null;
}

function TechnicalItem({ node, level = 0, onSelect, selectedId }: TechnicalItemProps) {
  const [expanded, setExpanded] = useState(level < 2);
  const [menuOpened, setMenuOpened] = useState(false);

  const canAddChild = () => {
    if (node.type === 'category') {
      switch (node.id) {
        case 'bugs': return 'Bug';
        case 'refactors': return 'Refactor';
        case 'tech-debt': return 'Debt Item';
        default: return null;
      }
    }
    return null;
  };

  const getIcon = () => {
    switch (node.id) {
      case 'bugs': return <IconBug size={18} />;
      case 'refactors': return <IconRefresh size={18} />;
      case 'tech-debt': return <IconClock size={18} />;
      default:
        if (node.severity === 'critical') return <IconAlertTriangle size={16} color="var(--app-danger)" />;
        return <IconCode size={14} />;
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'critical': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'yellow';
      case 'low': return 'blue';
      default: return 'gray';
    }
  };

  if (level === 0) {
    // Don't render the root node, just its children
    return (
      <>
        {node.children?.map(child => (
          <TechnicalItem 
            key={child.id} 
            node={child} 
            level={level + 1} 
            onSelect={onSelect}
            selectedId={selectedId}
          />
        ))}
      </>
    );
  }

  return (
    <Box className={classes.hierarchyItem} style={{ display: 'block', width: '100%' }}>
      <Box
        className={`${classes.hierarchyNode} ${selectedId === node.id ? classes.selected : ''}`}
        data-level={level}
        style={{ display: 'flex', alignItems: 'center', position: 'relative' }}
      >
        {node.children && (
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
              <Group gap="xs" style={{ flexShrink: 0 }}>
                {node.severity && (
                  <Badge 
                    size="xs" 
                    variant="light" 
                    color={getSeverityColor(node.severity)}
                  >
                    {node.severity}
                  </Badge>
                )}
              </Group>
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
                leftSection={<IconPlus size={16} />}
                onClick={() => {
                  console.log(`Add new ${canAddChild()} to ${node.title}`);
                  setMenuOpened(false);
                }}
              >
                Add {canAddChild()}
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        )}
      </Box>

      {node.children && (
        <Collapse in={expanded}>
          <Box className={classes.childrenContainer}>
            {node.children.map(child => (
              <TechnicalItem 
                key={child.id} 
                node={child} 
                level={level + 1} 
                onSelect={onSelect}
                selectedId={selectedId}
              />
            ))}
          </Box>
        </Collapse>
      )}
    </Box>
  );
}

interface TechnicalSidebarProps {
  onNodeSelect: (node: TechnicalNode) => void;
  selectedNodeId: string | null;
}

export function TechnicalSidebar({ onNodeSelect, selectedNodeId }: TechnicalSidebarProps) {
  return (
    <Box className={classes.container}>
      <Box className={classes.section}>
        <Text className={classes.sectionTitle}>Technical Issues</Text>
        <Stack gap={4}>
          <TechnicalItem 
            node={technicalData} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
          />
        </Stack>
      </Box>
    </Box>
  );
}