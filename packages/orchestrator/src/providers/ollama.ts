import type { Provider } from './types.js';

export const ollamaProvider: Provider = {
  name: 'ollama',

  async run({ storyId, onProgress }) {
    const startTime = Date.now();

    // Mock implementation - replace with actual Ollama integration
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Simulate streaming
    const totalTokens = 100;
    for (let i = 0; i < totalTokens; i += 5) {
      onProgress(i);
      await new Promise((resolve) => setTimeout(resolve, 150));
    }

    return {
      response: `Ollama's implementation for story ${storyId}:\n\n// Generated code would go here...`,
      tokens: totalTokens,
      duration: Date.now() - startTime
    };
  }
};
