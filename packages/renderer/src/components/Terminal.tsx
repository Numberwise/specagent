import { Box, Tabs, Text, ScrollArea } from '@mantine/core';
import { IconTerminal2, IconBrandOpenai } from '@tabler/icons-react';
import { useState } from 'react';
import classes from './Terminal.module.css';

export function Terminal() {
  const [activeTab, setActiveTab] = useState('terminal');

  return (
    <Box className={classes.container}>
      <Tabs 
        value={activeTab} 
        onChange={(value) => value && setActiveTab(value)}
        classNames={{
          root: classes.tabs,
          list: classes.tabsList,
          tab: classes.tab
        }}
      >
        <Tabs.List>
          <Tabs.Tab value="terminal" leftSection={<IconTerminal2 size={14} />}>
            Terminal
          </Tabs.Tab>
          <Tabs.Tab value="ai" leftSection={<IconBrandOpenai size={14} />}>
            AI Workspace
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="terminal" className={classes.panel}>
          <ScrollArea h="100%">
            <Box className={classes.terminalContent}>
              <Text className={classes.terminalLine} style={{ color: '#4EC9B0' }}>
                [Agent: Code Analyzer] Analyzing dashboard.js...
              </Text>
              <Text className={classes.terminalLine} style={{ color: '#CCCCCC' }}>
                Found 47 components | 12 hooks | 5 context providers
              </Text>
              <Text className={classes.terminalLine} style={{ color: '#CE9178' }}>
                Complexity score: 14.3 (WARNING: High)
              </Text>
              <Text className={classes.terminalLine} style={{ color: '#4EC9B0' }}>
                [Agent: Test Generator] Creating unit tests...
              </Text>
              <Text className={classes.terminalLine} style={{ color: '#CCCCCC' }}>
                ✓ Generated 45/70 tests (64.3%) | Coverage: 73.2%
              </Text>
              <Text className={classes.terminalLine}>
                <span style={{ color: '#569CD6' }}>$</span> pnpm test
              </Text>
              <Text className={classes.terminalLine} style={{ color: '#4EC9B0' }}>
                All tests passing ✓
              </Text>
            </Box>
          </ScrollArea>
        </Tabs.Panel>

        <Tabs.Panel value="ai" className={classes.panel}>
          <ScrollArea h="100%">
            <Box className={classes.terminalContent}>
              <Text className={classes.terminalLine} c="blue">
                AI Workspace initialized...
              </Text>
              <Text className={classes.terminalLine} c="dimmed">
                3 agents available: Code Analyzer, Test Generator, Refactor Assistant
              </Text>
            </Box>
          </ScrollArea>
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}