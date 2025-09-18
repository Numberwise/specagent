import { AppShell, Group, Text, TextInput, ActionIcon, Box, Tabs, Badge, useMantineColorScheme, useComputedColorScheme, SegmentedControl } from '@mantine/core';
import { IconMoon, IconSun, IconFileText, IconRobot, IconBug } from '@tabler/icons-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { StatusBar } from './StatusBar';
import { ProjectSwitcher } from './ProjectSwitcher';
import { useSelectedNode } from '../contexts/SelectedNodeContext';
import classes from './Layout.module.css';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme('light');
  const [mode, setMode] = useState<'product' | 'technical' | 'ai'>('product');
  const { selectedNode, setSelectedNode } = useSelectedNode();

  const handleNodeSelect = (node: any) => {
    setSelectedNode(node);
  };

  // Clear selected node when switching modes
  const handleModeChange = (value: string) => {
    setMode(value as 'product' | 'technical' | 'ai');
    setSelectedNode(null);
    
    // Navigate to first route of the new mode
    if (value === 'ai') {
      navigate('/orchestration');
    } else if (value === 'technical') {
      navigate('/health');
    } else {
      navigate('/alignment');
    }
  };
  
  // Check if we're in browser mode
  const isBrowser = !window.electron;

  const productRoutes = [
    { value: '/alignment', label: 'Alignment' },
    { value: '/definition', label: 'Definition' },
    { value: '/constraints', label: 'Constraints' },
    { value: '/validation', label: 'Validation' }
  ];

  const technicalRoutes = [
    { value: '/health', label: 'Health Overview' },
    { value: '/bugs', label: 'Bugs' },
    { value: '/refactors', label: 'Refactors' },
    { value: '/performance', label: 'Performance' }
  ];

  const aiRoutes = [
    { value: '/orchestration', label: 'Orchestration' },
    { value: '/agents', label: 'Agent Competition' },
    { value: '/implementation', label: 'Implementation' },
    { value: '/review', label: 'Review' }
  ];

  const routes = mode === 'product' ? productRoutes : mode === 'technical' ? technicalRoutes : aiRoutes;

  return (
    <>
      <AppShell
      header={{ height: 35 }}
      navbar={{ width: 280, breakpoint: 'sm' }}
      aside={{ width: 300, breakpoint: 'md' }}
      className={classes.appShell}
      padding={0}
      styles={{
        root: {
          paddingTop: isBrowser ? '40px' : '0',
          height: '100vh'
        },
        header: {
          top: isBrowser ? '40px' : '0',
          left: 0,
          right: 0,
          zIndex: 100,
          height: '35px'
        },
        navbar: {
          top: isBrowser ? '75px' : '35px',
          height: isBrowser ? 'calc(100vh - 75px - 22px)' : 'calc(100vh - 35px - 22px)',
          bottom: '22px'
        },
        aside: {
          top: isBrowser ? '75px' : '35px',
          height: isBrowser ? 'calc(100vh - 75px - 22px)' : 'calc(100vh - 35px - 22px)',
          bottom: '22px'
        },
        main: {
          paddingTop: '35px',
          paddingBottom: '22px'
        }
      }}
    >
      <AppShell.Header className={classes.header}>
        <Box h={35} className={classes.modeBar}>
          <Group justify="space-between" h="100%" align="center">
            <Group gap={0}>
              <Text fw={600} size="xs" c="dimmed" mr="md">Conductor</Text>
              <div className={classes.headerTabs}>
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
                  className={`${classes.headerTab} ${mode === 'ai' ? classes.active : ''}`}
                  onClick={() => handleModeChange('ai')}
                >
                  AI Orchestration
                </button>
              </div>
            </Group>

            <Group>
              <ProjectSwitcher />
              <ActionIcon
                variant="subtle"
                onClick={() => setColorScheme(computedColorScheme === 'dark' ? 'light' : 'dark')}
                size="sm"
                radius="md"
              >
                {computedColorScheme === 'dark' ? <IconSun size={14} stroke={1.5} /> : <IconMoon size={14} stroke={1.5} />}
              </ActionIcon>
            </Group>
          </Group>
        </Box>
      </AppShell.Header>

      <AppShell.Navbar className={classes.sidebar}>
        <Sidebar mode={mode} onNodeSelect={handleNodeSelect} />
      </AppShell.Navbar>

      <AppShell.Main className={classes.mainPanel}>
        {(mode === 'product' || mode === 'technical') && selectedNode ? (
          <Box className={classes.content} style={{ paddingTop: 0 }}>
            <Outlet />
          </Box>
        ) : (
          <>
            <Tabs
              value={location.pathname}
              onChange={(value) => value && navigate(value)}
              className={classes.tabs}
            >
              <Tabs.List className={classes.tabsList}>
                {routes.map((route) => (
                  <Tabs.Tab
                    key={route.value}
                    value={route.value}
                    className={classes.tab}
                  >
                    {route.label}
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs>

            <Box className={classes.content}>
              <Outlet />
            </Box>
          </>
        )}
      </AppShell.Main>

      <AppShell.Aside className={classes.rightPanel}>
        <RightPanel mode={mode} />
      </AppShell.Aside>
    </AppShell>
    
    {/* Status Bar - Showing in all modes for testing */}
    <StatusBar />
    </>
  );
}