#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOCKER_DIR="$(dirname "$SCRIPT_DIR")"

echo "Starting SpecAgent Docker container..."

# Create workspace directory if it doesn't exist
mkdir -p "$DOCKER_DIR/workspace"

# Start the container
docker-compose -f "$DOCKER_DIR/docker-compose.yml" up -d specagent-base

# Wait for health check
echo "Waiting for container to be healthy..."
for i in {1..30}; do
  if docker ps --format "table {{.Names}}\t{{.Status}}" | grep specagent-base | grep -q "Up"; then
    echo "Container is running!"
    
    # Check agent API
    if curl -s http://localhost:3100/health > /dev/null 2>&1; then
      echo "Agent API is healthy!"
      break
    fi
  fi
  sleep 2
done

echo ""
echo "SpecAgent container is ready!"
echo "Agent API: http://localhost:3100"
echo "Ollama API: http://localhost:11434"