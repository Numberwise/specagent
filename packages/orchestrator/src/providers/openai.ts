import type { Provider } from './types.js';

export const openaiProvider: Provider = {
  name: 'openai',

  async run({ storyId, onProgress }) {
    const startTime = Date.now();

    // Mock implementation - replace with actual OpenAI SDK
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Simulate streaming
    const totalTokens = 180;
    for (let i = 0; i < totalTokens; i += 15) {
      onProgress(i);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }

    return {
      response: `GPT-4's implementation for story ${storyId}:\n\n// Generated code would go here...`,
      tokens: totalTokens,
      duration: Date.now() - startTime
    };
  }
};
