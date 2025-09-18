import express from 'express';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { createServer } from 'http';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

// Import agent handlers
import { anthropicHandler } from './agents/anthropic.js';
import { openaiHandler } from './agents/openai.js';
import { googleHandler } from './agents/google.js';
import { ollamaHandler } from './agents/ollama.js';

dotenv.config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3100;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Active sessions
const sessions = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    sessions: sessions.size,
    providers: ['anthropic', 'openai', 'google', 'ollama']
  });
});

// Get project context
app.get('/api/projects/:projectId/context', (req, res) => {
  const { projectId } = req.params;
  const projectPath = `/workspace/projects/${projectId}`;
  
  // In production, would analyze project structure, dependencies, etc.
  res.json({
    projectId,
    projectPath,
    context: {
      files: [],
      dependencies: {},
      gitBranch: 'main',
      lastCommit: null
    }
  });
});

// Create agent session
app.post('/api/projects/:projectId/agents/:agentType/sessions', async (req, res) => {
  const { projectId, agentType } = req.params;
  const { storyId, config } = req.body;
  
  const sessionId = uuidv4();
  const session = {
    id: sessionId,
    projectId,
    agentType,
    storyId,
    config,
    status: 'active',
    createdAt: new Date()
  };
  
  sessions.set(sessionId, session);
  
  res.json({ sessionId, ...session });
});

// Execute agent task
app.post('/api/sessions/:sessionId/execute', async (req, res) => {
  const { sessionId } = req.params;
  const { prompt, context } = req.body;
  
  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }
  
  try {
    let handler;
    switch (session.agentType) {
      case 'anthropic':
        handler = anthropicHandler;
        break;
      case 'openai':
        handler = openaiHandler;
        break;
      case 'google':
        handler = googleHandler;
        break;
      case 'ollama':
        handler = ollamaHandler;
        break;
      default:
        throw new Error(`Unknown agent type: ${session.agentType}`);
    }
    
    const result = await handler.execute({
      prompt,
      context,
      config: session.config,
      projectPath: `/workspace/projects/${session.projectId}`
    });
    
    res.json(result);
  } catch (error) {
    console.error('Agent execution error:', error);
    res.status(500).json({ 
      error: error.message || 'Agent execution failed' 
    });
  }
});

// WebSocket for streaming responses
wss.on('connection', (ws, req) => {
  const sessionId = new URL(req.url, `http://localhost:${PORT}`).searchParams.get('session');
  
  if (!sessionId || !sessions.has(sessionId)) {
    ws.close(1008, 'Invalid session');
    return;
  }
  
  const session = sessions.get(sessionId);
  session.ws = ws;
  
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message.toString());
      
      if (data.type === 'execute') {
        let handler;
        switch (session.agentType) {
          case 'anthropic':
            handler = anthropicHandler;
            break;
          case 'openai':
            handler = openaiHandler;
            break;
          case 'google':
            handler = googleHandler;
            break;
          case 'ollama':
            handler = ollamaHandler;
            break;
        }
        
        if (handler && handler.stream) {
          await handler.stream({
            prompt: data.prompt,
            context: data.context,
            config: session.config,
            projectPath: `/workspace/projects/${session.projectId}`,
            onChunk: (chunk) => {
              ws.send(JSON.stringify({
                type: 'chunk',
                data: chunk
              }));
            },
            onComplete: (result) => {
              ws.send(JSON.stringify({
                type: 'complete',
                data: result
              }));
            },
            onError: (error) => {
              ws.send(JSON.stringify({
                type: 'error',
                error: error.message
              }));
            }
          });
        }
      }
    } catch (error) {
      ws.send(JSON.stringify({
        type: 'error',
        error: error.message
      }));
    }
  });
  
  ws.on('close', () => {
    if (session.ws === ws) {
      delete session.ws;
    }
  });
});

// Cleanup endpoint
app.delete('/api/sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  
  if (sessions.has(sessionId)) {
    const session = sessions.get(sessionId);
    if (session.ws) {
      session.ws.close();
    }
    sessions.delete(sessionId);
    res.json({ message: 'Session closed' });
  } else {
    res.status(404).json({ error: 'Session not found' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Agent API server running on port ${PORT}`);
  console.log('Available providers:', ['anthropic', 'openai', 'google', 'ollama']);
});