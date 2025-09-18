import { Box, Text, UnstyledButton, Group, Stack, Badge, Collapse, ActionIcon, Menu } from '@mantine/core';
import { IconChevronRight, IconChevronDown, IconCompass, IconFileText, IconFolder, IconFile, IconBulb, IconPackage, IconPlus, IconAlertCircle, IconGavel, IconArchive } from '@tabler/icons-react';
import { useState } from 'react';
import classes from './ProductSidebar.module.css';

interface HierarchyNode {
  id: string;
  type: 'northstar' | 'prd' | 'theme' | 'feature' | 'story';
  title: string;
  subtitle?: string;
  alignment?: number;
  children?: HierarchyNode[];
}


const userDocumentationData: HierarchyNode = {
  id: 'user-documentation',
  type: 'northstar',
  title: 'User Documentation',
  children: [
    {
      id: 'readme',
      type: 'theme',
      title: 'Readme',
      children: [
        {
          id: 'readme-1',
          type: 'story',
          title: 'Getting Started'
        },
        {
          id: 'readme-2',
          type: 'story',
          title: 'Installation Guide'
        },
        {
          id: 'readme-3',
          type: 'story',
          title: 'User Guide'
        }
      ]
    },
    {
      id: 'team-knowledge',
      type: 'theme',
      title: 'Team Knowledge',
      children: [
        {
          id: 'meeting-notes',
          type: 'feature',
          title: 'Meeting Notes',
          children: [
            {
              id: 'meeting-1',
              type: 'story',
              title: 'Q1 Planning Meeting'
            },
            {
              id: 'meeting-2',
              type: 'story',
              title: 'Architecture Review'
            },
            {
              id: 'meeting-3',
              type: 'story',
              title: 'Sprint Retrospective'
            }
          ]
        },
        {
          id: 'business-decisions',
          type: 'feature',
          title: 'Business Decisions',
          children: [
            {
              id: 'decision-1',
              type: 'story',
              title: 'Pricing Model Decision'
            },
            {
              id: 'decision-2',
              type: 'story',
              title: 'Target Market Analysis'
            },
            {
              id: 'decision-3',
              type: 'story',
              title: 'Feature Prioritization'
            }
          ]
        }
      ]
    }
  ]
};

const technicalDocumentationData: HierarchyNode = {
  id: 'technical-documentation',
  type: 'northstar',
  title: 'Technical Documentation',
  children: [
    {
      id: 'constitutions',
      type: 'theme',
      title: 'Constitution',
      children: [
        {
          id: 'const-1',
          type: 'story',
          title: 'Engineering Constitution'
        },
        {
          id: 'const-2',
          type: 'story',
          title: 'Product Constitution'
        },
        {
          id: 'const-3',
          type: 'story',
          title: 'Security Constitution'
        }
      ]
    },
    {
      id: 'adrs',
      type: 'theme',
      title: 'ADRs',
      children: [
        {
          id: 'adr-1',
          type: 'story',
          title: 'ADR-001: React Framework'
        },
        {
          id: 'adr-2',
          type: 'story',
          title: 'ADR-002: GraphQL API'
        },
        {
          id: 'adr-3',
          type: 'story',
          title: 'ADR-003: Event Sourcing'
        },
        {
          id: 'adr-4',
          type: 'story',
          title: 'ADR-004: Monorepo Structure'
        },
        {
          id: 'adr-5',
          type: 'story',
          title: 'ADR-005: CI/CD Pipeline'
        }
      ]
    },
    {
      id: 'dependency-docs',
      type: 'theme',
      title: 'Dependency Docs',
      children: [
        {
          id: 'dep-1',
          type: 'story',
          title: 'Frontend Dependencies'
        },
        {
          id: 'dep-2',
          type: 'story',
          title: 'Backend Dependencies'
        },
        {
          id: 'dep-3',
          type: 'story',
          title: 'Build Tool Dependencies'
        },
        {
          id: 'dep-4',
          type: 'story',
          title: 'Security Updates'
        }
      ]
    }
  ]
};

const hierarchyData: HierarchyNode = {
  id: 'northstar',
  type: 'northstar',
  title: 'North Star',
  children: [
    {
      id: 'prd-q1',
      type: 'prd',
      title: 'PRD: Q1 2024',
      children: [
        {
          id: 'theme-unified',
          type: 'theme',
          title: 'Unified Workspace',
          children: [
            {
              id: 'feature-dashboard',
              type: 'feature',
              title: 'Dashboard',
              children: [
                {
                  id: 'story-health-widget',
                  type: 'story',
                  title: 'Health Widget'
                },
                {
                  id: 'story-quick-actions',
                  type: 'story',
                  title: 'Quick Actions'
                },
                {
                  id: 'story-activity-feed',
                  type: 'story',
                  title: 'Activity Feed'
                }
              ]
            },
            {
              id: 'feature-notifications',
              type: 'feature',
              title: 'Notifications'
            },
            {
              id: 'feature-presence',
              type: 'feature',
              title: 'Team Presence'
            }
          ]
        },
        {
          id: 'theme-intelligence',
          type: 'theme',
          title: 'Intelligent Automation'
        },
        {
          id: 'theme-insights',
          type: 'theme',
          title: 'Team Insights'
        }
      ]
    }
  ]
};

interface HierarchyItemProps {
  node: HierarchyNode;
  level?: number;
  onSelect: (node: HierarchyNode) => void;
  selectedId: string | null;
}

function HierarchyItem({ node, level = 0, onSelect, selectedId }: HierarchyItemProps) {
  const [expanded, setExpanded] = useState(level < 3);
  const [menuOpened, setMenuOpened] = useState(false);

  const canAddChild = () => {
    switch (node.type) {
      case 'northstar': return 'PRD';
      case 'prd': return 'Theme';
      case 'theme': return 'Feature';
      case 'feature': return 'Story';
      default: return null;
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

  const getAlignmentColor = (alignment: number) => {
    if (alignment >= 80) return 'green';
    if (alignment >= 60) return 'yellow';
    return 'red';
  };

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
              <HierarchyItem 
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

interface ProductSidebarProps {
  onNodeSelect: (node: HierarchyNode) => void;
  selectedNodeId: string | null;
}

export function ProductSidebar({ onNodeSelect, selectedNodeId }: ProductSidebarProps) {
  return (
    <Box className={classes.container}>
      <Box className={classes.section}>
        <Text className={classes.sectionTitle}>Strategy Cascade</Text>
        <Stack gap={4}>
          <HierarchyItem 
            node={hierarchyData} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
          />
        </Stack>
      </Box>


      <Box className={classes.section}>
        <Text className={classes.sectionTitle}>Documentation</Text>
        <Stack gap={4}>
          <HierarchyItem 
            node={userDocumentationData} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
          />
          <HierarchyItem 
            node={technicalDocumentationData} 
            onSelect={onNodeSelect}
            selectedId={selectedNodeId}
          />
        </Stack>
      </Box>
    </Box>
  );
}