import { ipcMain } from 'electron';
import { z } from 'zod';
import path from 'node:path';
import { getDB } from '../services/db.js';
import { projectRegistry } from '../services/project-registry.js';
import { dockerService } from '../services/docker.js';
import { dockerHealthService } from '../services/docker-health.js';
import WebSocket from 'ws';

const StartRunSchema = z.object({
  storyId: z.string(),
  providers: z.array(z.enum(['anthropic', 'openai', 'google', 'ollama'])),
  projectId: z.string().optional()
});

const GetRunSchema = z.object({
  runId: z.string()
});

const CreateSessionSchema = z.object({
  projectId: z.string(),
  agentType: z.enum(['anthropic', 'openai', 'google', 'ollama']),
  storyId: z.string(),
  config: z.object({
    model: z.string().optional(),
    temperature: z.number().optional(),
    maxTokens: z.number().optional()
  }).optional()
});

export function registerAgentsIpc() {
  // New container-based agent session creation
  ipcMain.handle('agents:createSession', async (event, args) => {
    const { projectId, agentType, storyId, config } = CreateSessionSchema.parse(args);
    
    try {
      // Ensure Docker is running
      const health = await dockerHealthService.performHealthCheck(projectId);
      if (!health.healthy) {
        throw new Error('Docker container is not healthy');
      }
      
      // Get project context
      const project = await projectRegistry.getProject(projectId);
      if (!project) {
        throw new Error(`Project ${projectId} not found`);
      }
      
      // Create session via container API
      const response = await fetch(`http://localhost:3100/api/projects/${projectId}/agents/${agentType}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyId, config })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.statusText}`);
      }
      
      const session = await response.json();
      return session;
    } catch (error) {
      console.error('Create session error:', error);
      throw error;
    }
  });
  
  // Execute agent task via container
  ipcMain.handle('agents:execute', async (event, args) => {
    const { sessionId, prompt, context } = z.object({
      sessionId: z.string(),
      prompt: z.string(),
      context: z.any().optional()
    }).parse(args);
    
    try {
      const response = await fetch(`http://localhost:3100/api/sessions/${sessionId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, context })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to execute: ${response.statusText}`);
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Execute error:', error);
      throw error;
    }
  });
  
  // Stream agent responses via WebSocket
  ipcMain.handle('agents:streamExecute', async (event, args) => {
    const { sessionId, prompt, context } = z.object({
      sessionId: z.string(),
      prompt: z.string(),
      context: z.any().optional()
    }).parse(args);
    
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(`ws://localhost:3100?session=${sessionId}`);
      
      ws.on('open', () => {
        ws.send(JSON.stringify({
          type: 'execute',
          prompt,
          context
        }));
      });
      
      ws.on('message', (data) => {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'chunk':
            event.sender.send('agents:streamChunk', {
              sessionId,
              chunk: message.data
            });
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
    });
  });
  
  // Legacy startRun handler (updated to use containers)
  ipcMain.handle('agents:startRun', async (event, args) => {
    const { storyId, providers, projectId } = StartRunSchema.parse(args);
    const db = getDB();

    try {
      // Create run in database
      const run = await db.run.create({
        data: {
          storyId,
          providers: JSON.stringify(providers),
          status: 'queued',
          projectId: projectId || (await projectRegistry.getActiveProject())?.id
        }
      });

      // Import orchestrator dynamically
      const { startRun } = await import('@specagent/orchestrator');

      // Start the run with event streaming
      startRun({
        runId: run.id,
        storyId,
        providers,
        onProgress: (progress) => {
          event.sender.send('agents:progress', { runId: run.id, progress });
        },
        onComplete: async (result) => {
          await db.run.update({
            where: { id: run.id },
            data: {
              status: 'done',
              resultPath: result.outputPath,
              logs: JSON.stringify(result.logs)
            }
          });
          event.sender.send('agents:complete', { runId: run.id, result });
        },
        onError: async (error) => {
          await db.run.update({
            where: { id: run.id },
            data: {
              status: 'error',
              logs: JSON.stringify({ error: error.message })
            }
          });
          event.sender.send('agents:error', { runId: run.id, error: error.message });
        }
      });

      // Update status to running
      await db.run.update({
        where: { id: run.id },
        data: { status: 'running' }
      });

      return { runId: run.id };
    } catch (error) {
      console.error('Start run error:', error);
      throw error;
    }
  });

  ipcMain.handle('agents:getRun', async (_, args) => {
    const { runId } = GetRunSchema.parse(args);
    const db = getDB();

    try {
      const run = await db.run.findUnique({
        where: { id: runId }
      });
      if (run) {
        return {
          ...run,
          providers: JSON.parse(run.providers),
          logs: run.logs ? JSON.parse(run.logs) : null
        };
      }
      return run;
    } catch (error) {
      console.error('Get run error:', error);
      throw error;
    }
  });

  ipcMain.handle('agents:listRuns', async () => {
    const db = getDB();

    try {
      const runs = await db.run.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50
      });
      return runs.map((run) => ({
        ...run,
        providers: JSON.parse(run.providers),
        logs: run.logs ? JSON.parse(run.logs) : null
      }));
    } catch (error) {
      console.error('List runs error:', error);
      throw error;
    }
  });
  
  // Project management handlers
  // Disabled - using new ProjectManager instead
  /* ipcMain.handle('projects:create', async (_, args) => {
    const input = z.object({
      name: z.string(),
      path: z.string().optional(),
      type: z.enum(['webapp', 'api', 'fullstack', 'mobile', 'desktop', 'library', 'greenfield', 'brownfield']),
      containerStrategy: z.enum(['shared', 'isolated']).optional(),
      dependencies: z.record(z.string()).optional(),
      resourceLimits: z.object({
        memoryLimit: z.string(),
        cpuLimit: z.string(),
        diskLimit: z.string().optional()
      }).optional()
    }).parse(args);
    
    // Map frontend project types to backend types
    const projectType = ['webapp', 'api', 'fullstack', 'mobile', 'desktop', 'library'].includes(input.type) 
      ? 'greenfield' 
      : input.type as 'greenfield' | 'brownfield';
    
    // Generate default path if not provided
    const projectPath = input.path || path.join(process.env.HOME || '', 'Projects', input.name.toLowerCase().replace(/\s+/g, '-'));
    
    return projectRegistry.createProject({
      ...input,
      type: projectType,
      path: projectPath
    });
  }); */
  
  /* ipcMain.handle('projects:list', async (_, args) => {
    const { status } = z.object({
      status: z.enum(['active', 'sleeping', 'archived']).optional()
    }).parse(args || {});
    
    return projectRegistry.listProjects(status);
  });
  
  /* ipcMain.handle('projects:switch', async (_, args) => {
    const { projectId } = z.object({
      projectId: z.string()
    }).parse(args);
    
    await projectRegistry.switchProject(projectId);
    return { success: true };
  }); */
  
  ipcMain.handle('projects:analyze', async (_, args) => {
    const { path } = z.object({
      path: z.string()
    }).parse(args);
    
    return projectRegistry.analyzeProject(path);
  });
  
  ipcMain.handle('docker:status', async () => {
    return dockerService.checkStatus();
  });
  
  ipcMain.handle('docker:health', async (_, args) => {
    const { projectId } = z.object({
      projectId: z.string().optional()
    }).parse(args || {});
    
    return dockerHealthService.performHealthCheck(projectId);
  });
}
