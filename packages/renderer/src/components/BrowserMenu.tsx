import { Menu, Burger, Text, Group, Box, Divider } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { 
  IconFile, 
  IconSettings, 
  IconEye, 
  IconRobot,
  IconInfoCircle,
  IconPlus,
  IconFolder,
  IconDeviceFloppy,
  IconRefresh,
  IconSearch,
  IconLayoutSidebar,
  IconPlayerPlay,
  IconPlayerStop,
  IconFileText
} from '@tabler/icons-react';
import classes from './BrowserMenu.module.css';

export function BrowserMenu() {
  const [opened, { toggle }] = useDisclosure();
  
  // Only show in browser environment
  const isBrowser = !window.electron && !window.api;
  if (!isBrowser) {
    return null;
  }

  return (
    <Box className={classes.menuBar}>
      <Group gap="md" px="md" h="100%">
        <Menu opened={opened} onChange={toggle} position="bottom-start">
          <Menu.Target>
            <Burger 
              opened={opened} 
              onClick={toggle} 
              size="sm"
              className={classes.burger}
            />
          </Menu.Target>
          
          <Menu.Dropdown>
            <Menu.Label>File</Menu.Label>
            <Menu.Item leftSection={<IconPlus size={16} />}>
              New Story
            </Menu.Item>
            <Menu.Item leftSection={<IconFolder size={16} />}>
              Open Project...
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item leftSection={<IconDeviceFloppy size={16} />}>
              Save
            </Menu.Item>
            
            <Menu.Divider />
            
            <Menu.Label>View</Menu.Label>
            <Menu.Item leftSection={<IconLayoutSidebar size={16} />}>
              Toggle Sidebar
            </Menu.Item>
            <Menu.Item leftSection={<IconRefresh size={16} />}>
              Reload
            </Menu.Item>
            <Menu.Item leftSection={<IconSearch size={16} />}>
              Find...
            </Menu.Item>
            
            <Menu.Divider />
            
            <Menu.Label>Agents</Menu.Label>
            <Menu.Item leftSection={<IconPlayerPlay size={16} />}>
              Start Competition
            </Menu.Item>
            <Menu.Item leftSection={<IconPlayerStop size={16} />}>
              Stop All Agents
            </Menu.Item>
            <Menu.Item leftSection={<IconFileText size={16} />}>
              View Agent Logs
            </Menu.Item>
            
            <Menu.Divider />
            
            <Menu.Label>Help</Menu.Label>
            <Menu.Item leftSection={<IconInfoCircle size={16} />}>
              Documentation
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
        
        <Text size="sm" fw={600} c="dimmed">
          SpecAgent (Browser Mode)
        </Text>
      </Group>
    </Box>
  );
}