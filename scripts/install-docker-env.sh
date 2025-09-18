#!/bin/bash
# This script downloads and runs the SpecAgent Docker environment installer

set -e

GITHUB_REPO="specagent/specagent-docker"
INSTALL_DIR="/tmp/specagent-docker-install"

echo "📦 Downloading SpecAgent Docker environment..."

# Clean up any previous installation attempts
rm -rf "$INSTALL_DIR"

# Clone the Docker repository (in production, this would download a release)
if [ -d "/Users/erwinmaasbach/Documents/SpecAgent/specagent-docker" ]; then
    # For development, use local copy
    cp -r "/Users/erwinmaasbach/Documents/SpecAgent/specagent-docker" "$INSTALL_DIR"
else
    # In production, clone from GitHub
    git clone "https://github.com/$GITHUB_REPO.git" "$INSTALL_DIR" || {
        echo "Failed to download SpecAgent Docker environment"
        exit 1
    }
fi

# Run the installation script
cd "$INSTALL_DIR"
bash scripts/install.sh

# Clean up
cd /
rm -rf "$INSTALL_DIR"

echo "✅ Installation complete!"