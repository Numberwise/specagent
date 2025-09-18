import { GoogleGenerativeAI } from '@google/generative-ai';

class GoogleHandler {
  constructor() {
    this.client = null;
  }

  getClient() {
    if (!this.client) {
      const apiKey = process.env.GOOGLE_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_API_KEY not configured');
      }
      this.client = new GoogleGenerativeAI(apiKey);
    }
    return this.client;
  }

  async execute({ prompt, context, config, projectPath }) {
    const genAI = this.getClient();
    const startTime = Date.now();
    
    try {
      const model = genAI.getGenerativeModel({ 
        model: config.model || 'gemini-pro' 
      });
      
      const fullPrompt = this.buildPrompt(prompt, context, projectPath);
      
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();
      
      // Estimate tokens (Google doesn't provide exact counts in the same way)
      const estimatedTokens = Math.ceil((fullPrompt.length + text.length) / 4);
      
      return {
        response: text,
        tokens: estimatedTokens,
        duration: Date.now() - startTime,
        model: config.model || 'gemini-pro',
        usage: {
          inputTokens: Math.ceil(fullPrompt.length / 4),
          outputTokens: Math.ceil(text.length / 4)
        }
      };
    } catch (error) {
      console.error('Google AI API error:', error);
      throw new Error(`Google AI API error: ${error.message}`);
    }
  }

  async stream({ prompt, context, config, projectPath, onChunk, onComplete, onError }) {
    const genAI = this.getClient();
    const startTime = Date.now();
    let fullResponse = '';
    
    try {
      const model = genAI.getGenerativeModel({ 
        model: config.model || 'gemini-pro' 
      });
      
      const fullPrompt = this.buildPrompt(prompt, context, projectPath);
      
      const result = await model.generateContentStream(fullPrompt);
      
      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        fullResponse += chunkText;
        onChunk({
          text: chunkText,
          tokens: Math.ceil(chunkText.length / 4)
        });
      }
      
      const estimatedTokens = Math.ceil((fullPrompt.length + fullResponse.length) / 4);
      
      onComplete({
        response: fullResponse,
        tokens: estimatedTokens,
        duration: Date.now() - startTime,
        model: config.model || 'gemini-pro'
      });
    } catch (error) {
      console.error('Google AI streaming error:', error);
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
}

export const googleHandler = new GoogleHandler();