import type { Provider, ProgressEvent, RunResult } from '@specagent/shared';
import { anthropicProvider } from './providers/anthropic.js';
import { openaiProvider } from './providers/openai.js';
import { googleProvider } from './providers/google.js';
import { ollamaProvider } from './providers/ollama.js';
import pino from 'pino';

const logger = pino({ name: 'orchestrator' });

export interface RunConfig {
  runId: string;
  storyId: string;
  projectId?: string;
  providers: Provider[];
  onProgress: (progress: ProgressEvent) => void;
  onComplete: (result: RunResult) => void;
  onError: (error: Error) => void;
}

const providerMap = {
  anthropic: anthropicProvider,
  openai: openaiProvider,
  google: googleProvider,
  ollama: ollamaProvider
};

export async function startRun(config: RunConfig): Promise<void> {
  const { runId, storyId, projectId, providers, onProgress, onComplete, onError } = config;

  logger.info({ runId, storyId, providers }, 'Starting orchestrator run');

  try {
    const results: RunResult['providers'] = {};

    // Run providers in parallel (competition mode)
    const promises = providers.map(async (providerName) => {
      const provider = providerMap[providerName];
      if (!provider) {
        logger.warn({ provider: providerName }, 'Provider not found');
        return;
      }

      try {
        onProgress({
          runId,
          provider: providerName,
          stage: 'connecting',
          message: `Connecting to ${providerName}...`
        });

        const result = await provider.run({
          storyId,
          projectId,
          onProgress: (tokens) => {
            onProgress({
              runId,
              provider: providerName,
              stage: 'streaming',
              tokens,
              message: `Streaming response...`
            });
          }
        });

        results[providerName] = {
          success: true,
          response: result.response,
          tokens: result.tokens,
          duration: result.duration
        };

        onProgress({
          runId,
          provider: providerName,
          stage: 'complete',
          message: 'Completed successfully'
        });
      } catch (error) {
        logger.error({ provider: providerName, error }, 'Provider error');
        results[providerName] = {
          success: false,
          error: error instanceof Error ? error.message : String(error)
        };

        onProgress({
          runId,
          provider: providerName,
          stage: 'complete',
          error: error instanceof Error ? error.message : String(error)
        });
      }
    });

    await Promise.all(promises);

    const outputPath = `/tmp/specagent-run-${runId}.json`;

    onComplete({
      outputPath,
      logs: { completed: new Date().toISOString() },
      providers: results
    });
  } catch (error) {
    logger.error({ runId, error }, 'Orchestrator error');
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}
