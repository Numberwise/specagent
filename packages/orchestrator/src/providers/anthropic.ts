import type { Provider, ProviderConfig, ProviderResult } from './types.js';
import WebSocket from 'ws';

export const anthropicProvider: Provider = {
  name: 'anthropic',

  async run(config: ProviderConfig): Promise<ProviderResult> {
    const { storyId, projectId, prompt, context, onProgress, model, temperature, maxTokens } = config;
    
    // If no projectId, use default/mock implementation
    if (!projectId) {
      return this.runMock(config);
    }
    
    try {
      // Create session
      const sessionResponse = await fetch(`http://localhost:3100/api/projects/${projectId}/agents/anthropic/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          storyId, 
          config: { model, temperature, maxTokens } 
        })
      });
      
      if (!sessionResponse.ok) {
        throw new Error(`Failed to create session: ${sessionResponse.statusText}`);
      }
      
      const { sessionId } = await sessionResponse.json();
      
      // Stream execution via WebSocket
      return new Promise((resolve, reject) => {
        const ws = new WebSocket(`ws://localhost:3100?session=${sessionId}`);
        let totalTokens = 0;
        
        ws.on('open', () => {
          ws.send(JSON.stringify({
            type: 'execute',
            prompt: prompt || `Implement the requirements for story ${storyId}`,
            context
          }));
        });
        
        ws.on('message', (data) => {
          const message = JSON.parse(data.toString());
          
          switch (message.type) {
            case 'chunk':
              totalTokens += message.data.tokens || 0;
              onProgress(totalTokens);
              break;
            case 'complete':
              ws.close();
              resolve(message.data);
              break;
            case 'error':
              ws.close();
              reject(new Error(message.error));
              break;
          }
        });
        
        ws.on('error', (error) => {
          reject(error);
        });
        
        // Cleanup session after completion
        ws.on('close', async () => {
          try {
            await fetch(`http://localhost:3100/api/sessions/${sessionId}`, {
              method: 'DELETE'
            });
          } catch (error) {
            console.error('Failed to cleanup session:', error);
          }
        });
      });
    } catch (error) {
      console.error('Anthropic provider error:', error);
      // Fallback to mock implementation
      return this.runMock(config);
    }
  },
  
  async runMock(config: ProviderConfig): Promise<ProviderResult> {
    const { storyId, onProgress } = config;
    const startTime = Date.now();
    
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    // Simulate streaming
    const totalTokens = 150;
    for (let i = 0; i < totalTokens; i += 10) {
      onProgress(i);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    
    return {
      response: `Claude's implementation for story ${storyId}:\n\n// Generated code would go here...`,
      tokens: totalTokens,
      duration: Date.now() - startTime,
      model: 'claude-3-mock'
    };
  }
};
