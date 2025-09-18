# SpecAgent Docker Integration

This directory contains the Docker-based infrastructure for running AI agents in isolated containers with full development environment support.

## Architecture

- **Base Container**: Ubuntu 22.04 with all AI SDKs (Anthropic, OpenAI, Google, Ollama) and development tools
- **Agent API Server**: Express.js server running on port 3100 for agent communication
- **Multi-Project Support**: Namespace isolation for multiple projects in shared container
- **Resource Management**: Smart resource allocation and auto-sleep policies

## Quick Start

1. **Build the base container:**
   ```bash
   ./docker/scripts/build.sh
   ```

2. **Start the container:**
   ```bash
   ./docker/scripts/start.sh
   ```

3. **Stop the container:**
   ```bash
   ./docker/scripts/stop.sh
   ```

## Directory Structure

```
docker/
├── base/                 # Base container configuration
│   ├── Dockerfile       # Main container definition
│   ├── supervisord.conf # Process management
│   └── startup.sh      # Container startup script
├── agent-server/        # Agent API server
│   ├── server.js       # Main server
│   └── agents/         # Provider implementations
├── scripts/            # Management scripts
└── docker-compose.yml  # Container orchestration
```

## Features

### AI SDKs Included
- Anthropic Claude SDK
- OpenAI GPT SDK  
- Google Gemini SDK
- Ollama (local models)

### Development Tools
- Node.js 18+ with npm, pnpm, yarn
- Python 3.11 with pip
- Go 1.21+
- Rust (latest)
- Git, Docker CLI

### Container Communication
- Agent API on port 3100
- WebSocket support for streaming
- Ollama on port 11434
- Development servers on ports 3000-3099, 8000-8099

### Project Management
- Shared container for multiple projects (default)
- Isolated containers for specific projects
- Git worktree support per agent
- Resource limits and auto-sleep

## Environment Variables

Set these in your `.env` file or pass to Docker:

```bash
ANTHROPIC_API_KEY=your-key
OPENAI_API_KEY=your-key  
GOOGLE_API_KEY=your-key
SPECAGENT_WORKSPACE=/path/to/workspace
CONTAINER_MEMORY_LIMIT=4g
CONTAINER_CPU_LIMIT=2
```

## API Endpoints

### Health Check
```
GET http://localhost:3100/health
```

### Create Agent Session
```
POST http://localhost:3100/api/projects/{projectId}/agents/{agentType}/sessions
{
  "storyId": "story-123",
  "config": {
    "model": "claude-3-opus-20240229",
    "temperature": 0.7,
    "maxTokens": 4096
  }
}
```

### Execute Task
```
POST http://localhost:3100/api/sessions/{sessionId}/execute
{
  "prompt": "Implement the user authentication feature",
  "context": {
    "files": ["src/auth.js"],
    "dependencies": {"express": "^4.18.0"}
  }
}
```

### WebSocket Streaming
```
ws://localhost:3100?session={sessionId}
```

## Troubleshooting

### Container won't start
- Ensure Docker Desktop is running
- Check port conflicts (3100, 11434)
- Review logs: `docker logs specagent-base`

### Agent API not responding
- Check health endpoint: `curl http://localhost:3100/health`
- Verify API keys are set in environment
- Check agent server logs in container

### Memory issues
- Adjust `CONTAINER_MEMORY_LIMIT` in docker-compose.yml
- Enable auto-sleep for inactive projects
- Use isolated containers for large projects