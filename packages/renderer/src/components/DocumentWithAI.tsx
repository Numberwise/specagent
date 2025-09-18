import { Box, Button, Stack } from '@mantine/core';
import { IconSparkles } from '@tabler/icons-react';
import { useState } from 'react';
import { AIChatModal } from './AIChatModal';
import classes from './DocumentWithAI.module.css';

interface DocumentWithAIProps {
  children: React.ReactNode;
  documentType: 'northstar' | 'prd' | 'theme' | 'feature' | 'story';
  currentData: any;
  onUpdate?: (updates: any) => void;
}

export function DocumentWithAI({ children, documentType, currentData, onUpdate }: DocumentWithAIProps) {
  const [aiChatOpened, setAiChatOpened] = useState(false);

  return (
    <>
      <Box className={classes.container}>
        <Box className={classes.aiButtonContainer}>
          <Button
            leftSection={<IconSparkles size={18} />}
            onClick={() => setAiChatOpened(true)}
            variant="gradient"
            gradient={{ from: '#ff6b35', to: '#f7931e', deg: 45 }}
            styles={{
              root: {
                border: 'none',
                fontWeight: 600
              }
            }}
          >
            AI Assistant
          </Button>
        </Box>
        
        {children}
      </Box>

      <AIChatModal
        opened={aiChatOpened}
        onClose={() => setAiChatOpened(false)}
        documentType={documentType}
        currentData={currentData}
        onUpdate={(updates) => {
          console.log('AI updates:', updates);
          onUpdate?.(updates);
        }}
      />
    </>
  );
}