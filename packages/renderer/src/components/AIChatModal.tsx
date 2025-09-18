import { Modal, Stack, Textarea, Button, Group, Text, Select, Paper, ScrollArea, Box } from '@mantine/core';
import { IconSend, IconRobot, IconUser } from '@tabler/icons-react';
import { useState } from 'react';
import classes from './AIChatModal.module.css';

interface AIChatModalProps {
  opened: boolean;
  onClose: () => void;
  documentType: 'northstar' | 'prd' | 'theme' | 'feature' | 'story';
  currentData: any;
  onUpdate: (updates: any) => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AIChatModal({ opened, onClose, documentType, currentData, onUpdate }: AIChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `I'm here to help you create your ${documentType} document. I can analyze your requirements and fill in the document fields based on our conversation. What would you like to work on?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [aiModel, setAiModel] = useState('gpt-4');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate AI response - in real implementation, this would call your AI service
    setTimeout(() => {
      const assistantMessage: Message = {
        role: 'assistant',
        content: `I understand you want to work on "${input}". Based on this, I can help fill in the ${documentType} document. Would you like me to generate suggestions for the specific sections?`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group>
          <IconRobot size={24} />
          <Text fw={600}>AI Assistant - {documentType.charAt(0).toUpperCase() + documentType.slice(1)} Document</Text>
        </Group>
      }
      size="lg"
      styles={{
        body: { height: '600px', display: 'flex', flexDirection: 'column' }
      }}
    >
      <Stack style={{ height: '100%' }} gap="md">
        <Select
          label="AI Model"
          value={aiModel}
          onChange={(value) => value && setAiModel(value)}
          data={[
            { label: 'GPT-4', value: 'gpt-4' },
            { label: 'GPT-3.5', value: 'gpt-3.5' },
            { label: 'Claude', value: 'claude' },
            { label: 'Custom Model', value: 'custom' }
          ]}
        />

        <ScrollArea style={{ flex: 1 }} className={classes.chatArea}>
          <Stack gap="md">
            {messages.map((message, index) => (
              <Paper
                key={index}
                p="md"
                className={message.role === 'user' ? classes.userMessage : classes.assistantMessage}
              >
                <Group gap="xs" mb="xs">
                  {message.role === 'user' ? <IconUser size={16} /> : <IconRobot size={16} />}
                  <Text size="sm" fw={600}>
                    {message.role === 'user' ? 'You' : 'AI Assistant'}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {message.timestamp.toLocaleTimeString()}
                  </Text>
                </Group>
                <Text>{message.content}</Text>
              </Paper>
            ))}
            {isLoading && (
              <Paper p="md" className={classes.assistantMessage}>
                <Group gap="xs">
                  <IconRobot size={16} />
                  <Text size="sm" c="dimmed">AI is thinking...</Text>
                </Group>
              </Paper>
            )}
          </Stack>
        </ScrollArea>

        <Box>
          <Textarea
            placeholder="Ask me about your document or describe what you want to create..."
            value={input}
            onChange={(e) => setInput(e.currentTarget.value)}
            onKeyPress={handleKeyPress}
            minRows={2}
            maxRows={4}
            autosize
          />
          <Group justify="space-between" mt="md">
            <Text size="xs" c="dimmed">
              Press Enter to send, Shift+Enter for new line
            </Text>
            <Group>
              <Button
                variant="subtle"
                onClick={() => {
                  // Example: Apply AI suggestions to document
                  onUpdate({
                    // This would be populated by actual AI response
                    summary: 'AI generated summary...'
                  });
                }}
              >
                Apply Suggestions
              </Button>
              <Button
                rightSection={<IconSend size={16} />}
                onClick={sendMessage}
                loading={isLoading}
              >
                Send
              </Button>
            </Group>
          </Group>
        </Box>
      </Stack>
    </Modal>
  );
}