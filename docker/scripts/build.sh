#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOCKER_DIR="$(dirname "$SCRIPT_DIR")"

echo "Building SpecAgent Docker base image..."

# Build the base image
docker-compose -f "$DOCKER_DIR/docker-compose.yml" build specagent-base

echo "Base image built successfully!"
echo ""
echo "To start the container, run:"
echo "  ./docker/scripts/start.sh"