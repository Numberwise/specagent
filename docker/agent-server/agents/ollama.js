import { Readable } from 'stream';

class OllamaHandler {
  constructor() {
    this.baseUrl = 'http://localhost:11434';
  }

  async execute({ prompt, context, config, projectPath }) {
    const startTime = Date.now();
    
    try {
      const fullPrompt = this.buildPrompt(prompt, context, projectPath);
      
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.model || 'llama2',
          prompt: fullPrompt,
          stream: false,
          options: {
            temperature: config.temperature || 0.7,
            num_predict: config.maxTokens || 4096,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        response: data.response,
        tokens: data.prompt_eval_count + data.eval_count,
        duration: Date.now() - startTime,
        model: config.model || 'llama2',
        usage: {
          inputTokens: data.prompt_eval_count,
          outputTokens: data.eval_count
        }
      };
    } catch (error) {
      console.error('Ollama API error:', error);
      throw new Error(`Ollama API error: ${error.message}`);
    }
  }

  async stream({ prompt, context, config, projectPath, onChunk, onComplete, onError }) {
    const startTime = Date.now();
    let fullResponse = '';
    let totalTokens = 0;
    
    try {
      const fullPrompt = this.buildPrompt(prompt, context, projectPath);
      
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.model || 'llama2',
          prompt: fullPrompt,
          stream: true,
          options: {
            temperature: config.temperature || 0.7,
            num_predict: config.maxTokens || 4096,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            
            if (data.response) {
              fullResponse += data.response;
              onChunk({
                text: data.response,
                tokens: 1 // Approximate
              });
            }

            if (data.done) {
              totalTokens = (data.prompt_eval_count || 0) + (data.eval_count || 0);
            }
          } catch (e) {
            console.error('Failed to parse Ollama response:', e);
          }
        }
      }

      onComplete({
        response: fullResponse,
        tokens: totalTokens,
        duration: Date.now() - startTime,
        model: config.model || 'llama2'
      });
    } catch (error) {
      console.error('Ollama streaming error:', error);
      onError(error);
    }
  }

  buildPrompt(prompt, context, projectPath) {
    let fullPrompt = `You are an AI assistant helping with a software development project located at ${projectPath}.\n\n`;
    
    if (context) {
      if (context.projectDescription) {
        fullPrompt += `Project Description: ${context.projectDescription}\n\n`;
      }
      
      if (context.files && context.files.length > 0) {
        fullPrompt += `Relevant files:\n${context.files.map(f => `- ${f}`).join('\n')}\n\n`;
      }
      
      if (context.dependencies) {
        fullPrompt += `Project dependencies:\n${JSON.stringify(context.dependencies, null, 2)}\n\n`;
      }
      
      if (context.gitBranch) {
        fullPrompt += `Current git branch: ${context.gitBranch}\n\n`;
      }
    }
    
    fullPrompt += `User request: ${prompt}`;
    
    return fullPrompt;
  }

  async listModels() {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`);
      if (!response.ok) {
        throw new Error(`Failed to list models: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.models || [];
    } catch (error) {
      console.error('Failed to list Ollama models:', error);
      return [];
    }
  }
}

export const ollamaHandler = new OllamaHandler();