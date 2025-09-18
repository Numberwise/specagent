#!/bin/bash
set -e

# Create necessary directories
mkdir -p /var/log/supervisor

# Initialize git config if not already done
if [ ! -f /root/.gitconfig ]; then
    git config --global user.email "agent@specagent.local"
    git config --global user.name "SpecAgent"
    git config --global init.defaultBranch main
fi

# Start Docker daemon if Docker-in-Docker is enabled
if [ -S /var/run/docker.sock ]; then
    echo "Docker socket mounted, Docker-in-Docker available"
else
    echo "Docker socket not mounted, Docker-in-Docker not available"
fi

# Ensure shared directories have correct permissions
chmod -R 755 /workspace/shared

# Start supervisord
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf