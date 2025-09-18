import { Box, Group, Text, ActionIcon, useMantineColorScheme, useComputedColorScheme } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ProductSidebarConnected } from './ProductSidebarConnected';
import { TechnicalSidebar } from './TechnicalSidebar';
import { RightPanel } from './RightPanel';
import { Terminal } from './Terminal';
import { StatusBar } from './StatusBar';
import { ProjectSwitcher } from './ProjectSwitcher';
import { useSelectedNode } from '../contexts/SelectedNodeContext';
import { useResizable } from '../hooks/useResizable';
import classes from './Layout2.module.css';

export function Layout2() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme('light');
  const [mode, setMode] = useState<'product' | 'technical' | 'flow' | 'ai'>('product');
  const { selectedNode, setSelectedNode } = useSelectedNode();
  
  // Resizable panels
  const leftSidebar = useResizable({
    initialSize: 240,
    minSize: 180,
    maxSize: 400,
    direction: 'horizontal',
  });

  const rightPanel = useResizable({
    initialSize: 320,
    minSize: 280,
    maxSize: 480,
    direction: 'horizontal',
    isRightPanel: true,
  });

  const terminal = useResizable({
    initialSize: 200,
    minSize: 100,
    maxSize: 400,
    direction: 'vertical',
  });

  const handleNodeSelect = (node: any) => {
    setSelectedNode(node);
    // Navigate to appropriate route when node is selected
    if (mode === 'product') {
      navigate('/product/story');
    }
  };

  // Clear selected node when switching modes
  const handleModeChange = (value: string) => {
    setMode(value as 'product' | 'technical' | 'flow' | 'ai');
    setSelectedNode(null);
    
    // Navigate to first route of the new mode
    if (value === 'ai') {
      navigate('/orchestration');
    } else if (value === 'technical') {
      navigate('/health');
    } else if (value === 'flow') {
      navigate('/flow');
    } else {
      navigate('/alignment');
    }
  };

  return (
    <Box className={classes.container}>
      {/* Header */}
      <Box className={classes.header}>
        <Group justify="space-between" h="100%" align="center">
          <Group gap="md">
            <ProjectSwitcher />
            <Box className={classes.headerTabs}>
              <button
                className={`${classes.headerTab} ${mode === 'product' ? classes.active : ''}`}
                onClick={() => handleModeChange('product')}
              >
                Product Planning
              </button>
              <button
                className={`${classes.headerTab} ${mode === 'technical' ? classes.active : ''}`}
                onClick={() => handleModeChange('technical')}
              >
                Technical Health
              </button>
              <button
                className={`${classes.headerTab} ${mode === 'flow' ? classes.active : ''}`}
                onClick={() => handleModeChange('flow')}
              >
                Flow
              </button>
              <button
                className={`${classes.headerTab} ${mode === 'ai' ? classes.active : ''}`}
                onClick={() => handleModeChange('ai')}
              >
                AI Orchestration
              </button>
            </Box>
          </Group>

          <ActionIcon
            variant="subtle"
            onClick={() => setColorScheme(computedColorScheme === 'dark' ? 'light' : 'dark')}
            size="sm"
            radius="md"
          >
            {computedColorScheme === 'dark' ? <IconSun size={14} stroke={1.5} /> : <IconMoon size={14} stroke={1.5} />}
          </ActionIcon>
        </Group>
      </Box>

      {/* Main Content */}
      <Box className={classes.mainArea}>
        {/* Upper Content Area */}
        <Box className={classes.contentArea} style={{ height: `calc(100% - ${terminal.size}px)` }}>
          {/* Left Sidebar */}
          {(mode === 'product' || mode === 'technical') && (
            <>
              <Box className={classes.leftSidebar} style={{ width: leftSidebar.size }}>
                {mode === 'product' && (
                  <ProductSidebarConnected onNodeSelect={handleNodeSelect} selectedNodeId={selectedNode?.id ?? null} />
                )}
                {mode === 'technical' && (
                  <TechnicalSidebar onNodeSelect={handleNodeSelect} selectedNodeId={selectedNode?.id ?? null} />
                )}
              </Box>
              <Box
                className={classes.resizeHandle}
                onMouseDown={leftSidebar.handleMouseDown}
                style={{ cursor: 'col-resize' }}
              />
            </>
          )}

          {/* Center Content */}
          <Box className={classes.centerContent}>
            <Box className={classes.editorTabs}>
              <Box className={classes.editorTab}>
                <Text size="sm">
                  {mode === 'flow' 
                    ? 'Flow Management'
                    : (selectedNode?.title || 'Welcome')}
                </Text>
              </Box>
            </Box>
            <Box className={classes.editorContent}>
              <Outlet />
            </Box>
          </Box>

          {/* Right Panel with resize handle */}
          <Box
            className={classes.resizeHandle}
            onMouseDown={rightPanel.handleMouseDown}
            style={{ cursor: 'col-resize' }}
          />
          <Box className={classes.rightPanel} style={{ width: rightPanel.size }}>
            <RightPanel mode={mode} />
          </Box>
        </Box>

        {/* Terminal resize handle */}
        <Box
          className={classes.resizeHandleHorizontal}
          onMouseDown={terminal.handleMouseDown}
          style={{ cursor: 'row-resize' }}
        />

        {/* Terminal Area */}
        <Box 
          className={classes.terminalArea} 
          style={{ height: terminal.size }}
        >
          <Terminal />
        </Box>
      </Box>

      {/* Status Bar */}
      <StatusBar />
    </Box>
  );
}