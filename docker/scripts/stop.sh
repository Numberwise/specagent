#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOCKER_DIR="$(dirname "$SCRIPT_DIR")"

echo "Stopping SpecAgent Docker containers..."

# Stop all SpecAgent containers
docker-compose -f "$DOCKER_DIR/docker-compose.yml" down

echo "Containers stopped."