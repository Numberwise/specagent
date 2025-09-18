import OpenAI from 'openai';

class OpenAIHandler {
  constructor() {
    this.client = null;
  }

  getClient() {
    if (!this.client) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error('OPENAI_API_KEY not configured');
      }
      this.client = new OpenAI({ apiKey });
    }
    return this.client;
  }

  async execute({ prompt, context, config, projectPath }) {
    const client = this.getClient();
    const startTime = Date.now();
    
    try {
      const messages = this.buildMessages(prompt, context, projectPath);
      
      const response = await client.chat.completions.create({
        model: config.model || 'gpt-4-turbo-preview',
        messages,
        max_tokens: config.maxTokens || 4096,
        temperature: config.temperature || 0.7,
      });

      const choice = response.choices[0];
      
      return {
        response: choice.message.content,
        tokens: response.usage.total_tokens,
        duration: Date.now() - startTime,
        model: response.model,
        usage: {
          inputTokens: response.usage.prompt_tokens,
          outputTokens: response.usage.completion_tokens
        }
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  async stream({ prompt, context, config, projectPath, onChunk, onComplete, onError }) {
    const client = this.getClient();
    const startTime = Date.now();
    let fullResponse = '';
    
    try {
      const messages = this.buildMessages(prompt, context, projectPath);
      
      const stream = await client.chat.completions.create({
        model: config.model || 'gpt-4-turbo-preview',
        messages,
        max_tokens: config.maxTokens || 4096,
        temperature: config.temperature || 0.7,
        stream: true
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          fullResponse += content;
          onChunk({
            text: content,
            tokens: 0 // OpenAI doesn't provide token count in stream
          });
        }
      }

      // Get final token count
      const finalResponse = await client.chat.completions.create({
        model: config.model || 'gpt-4-turbo-preview',
        messages: [...messages, { role: 'assistant', content: fullResponse }],
        max_tokens: 1,
        temperature: 0
      });

      onComplete({
        response: fullResponse,
        tokens: finalResponse.usage.total_tokens,
        duration: Date.now() - startTime,
        model: config.model || 'gpt-4-turbo-preview'
      });
    } catch (error) {
      console.error('OpenAI streaming error:', error);
      onError(error);
    }
  }

  buildMessages(prompt, context, projectPath) {
    const messages = [];
    
    // System message with context
    let systemContent = `You are an AI assistant helping with a software development project located at ${projectPath}.`;
    
    if (context) {
      if (context.projectDescription) {
        systemContent += `\n\nProject Description: ${context.projectDescription}`;
      }
      
      if (context.files && context.files.length > 0) {
        systemContent += `\n\nRelevant files:\n${context.files.map(f => `- ${f}`).join('\n')}`;
      }
      
      if (context.dependencies) {
        systemContent += `\n\nProject dependencies:\n${JSON.stringify(context.dependencies, null, 2)}`;
      }
      
      if (context.gitBranch) {
        systemContent += `\n\nCurrent git branch: ${context.gitBranch}`;
      }
    }
    
    messages.push({ role: 'system', content: systemContent });
    messages.push({ role: 'user', content: prompt });
    
    return messages;
  }
}

export const openaiHandler = new OpenAIHandler();