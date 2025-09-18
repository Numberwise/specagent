export interface ProviderConfig {
  storyId: string;
  projectId?: string;
  prompt?: string;
  context?: any;
  onProgress: (tokens: number) => void;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface ProviderResult {
  response: string;
  tokens: number;
  duration: number;
  model?: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface Provider {
  name: string;
  run(config: ProviderConfig): Promise<ProviderResult>;
}
