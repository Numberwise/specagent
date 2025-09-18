import type { Provider } from './types.js';

export const googleProvider: Provider = {
  name: 'google',

  async run({ storyId, onProgress }) {
    const startTime = Date.now();

    // Mock implementation - replace with actual Google/Gemini SDK
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Simulate streaming
    const totalTokens = 120;
    for (let i = 0; i < totalTokens; i += 8) {
      onProgress(i);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }

    return {
      response: `Gemini's implementation for story ${storyId}:\n\n// Generated code would go here...`,
      tokens: totalTokens,
      duration: Date.now() - startTime
    };
  }
};
