import Anthropic from '@anthropic-ai/sdk';

class AnthropicHandler {
  constructor() {
    this.client = null;
  }

  getClient() {
    if (!this.client) {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY not configured');
      }
      this.client = new Anthropic({ apiKey });
    }
    return this.client;
  }

  async execute({ prompt, context, config, projectPath }) {
    const client = this.getClient();
    const startTime = Date.now();
    
    try {
      // Build system prompt with project context
      const systemPrompt = this.buildSystemPrompt(context, projectPath);
      
      const response = await client.messages.create({
        model: config.model || 'claude-3-opus-20240229',
        max_tokens: config.maxTokens || 4096,
        temperature: config.temperature || 0.7,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      const content = response.content[0].text;
      
      return {
        response: content,
        tokens: response.usage.input_tokens + response.usage.output_tokens,
        duration: Date.now() - startTime,
        model: response.model,
        usage: {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens
        }
      };
    } catch (error) {
      console.error('Anthropic API error:', error);
      throw new Error(`Anthropic API error: ${error.message}`);
    }
  }

  async stream({ prompt, context, config, projectPath, onChunk, onComplete, onError }) {
    const client = this.getClient();
    const startTime = Date.now();
    let totalTokens = 0;
    let fullResponse = '';
    
    try {
      const systemPrompt = this.buildSystemPrompt(context, projectPath);
      
      const stream = await client.messages.create({
        model: config.model || 'claude-3-opus-20240229',
        max_tokens: config.maxTokens || 4096,
        temperature: config.temperature || 0.7,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        stream: true
      });

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta') {
          const text = chunk.delta.text;
          fullResponse += text;
          onChunk({
            text,
            tokens: chunk.delta.tokens || 0
          });
        } else if (chunk.type === 'message_delta') {
          if (chunk.usage) {
            totalTokens = chunk.usage.input_tokens + chunk.usage.output_tokens;
          }
        }
      }

      onComplete({
        response: fullResponse,
        tokens: totalTokens,
        duration: Date.now() - startTime,
        model: config.model || 'claude-3-opus-20240229'
      });
    } catch (error) {
      console.error('Anthropic streaming error:', error);
      onError(error);
    }
  }

  buildSystemPrompt(context, projectPath) {
    let systemPrompt = `You are an AI assistant helping with a software development project located at ${projectPath}.`;
    
    if (context) {
      if (context.projectDescription) {
        systemPrompt += `\n\nProject Description: ${context.projectDescription}`;
      }
      
      if (context.files && context.files.length > 0) {
        systemPrompt += `\n\nRelevant files:\n${context.files.map(f => `- ${f}`).join('\n')}`;
      }
      
      if (context.dependencies) {
        systemPrompt += `\n\nProject dependencies:\n${JSON.stringify(context.dependencies, null, 2)}`;
      }
      
      if (context.gitBranch) {
        systemPrompt += `\n\nCurrent git branch: ${context.gitBranch}`;
      }
    }
    
    systemPrompt += '\n\nPlease provide helpful, accurate responses based on the project context.';
    
    return systemPrompt;
  }
}

export const anthropicHandler = new AnthropicHandler();