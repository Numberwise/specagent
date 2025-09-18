# Base development container for SpecAgent with all AI SDKs
FROM ubuntu:22.04

# Prevent interactive prompts during package installation
ENV DEBIAN_FRONTEND=noninteractive
ENV TZ=UTC

# Install base dependencies and development tools
RUN apt-get update && apt-get install -y \
    # Basic utilities
    curl \
    wget \
    git \
    vim \
    nano \
    htop \
    build-essential \
    software-properties-common \
    ca-certificates \
    gnupg \
    lsb-release \
    # Python dependencies
    python3.11 \
    python3.11-dev \
    python3-pip \
    python3.11-venv \
    # Network tools
    net-tools \
    iputils-ping \
    dnsutils \
    # Process management
    supervisor \
    # Docker-in-Docker support
    iptables \
    && rm -rf /var/lib/apt/lists/*

# Install Docker CLI for Docker-in-Docker support
RUN curl -fsSL https://download.docker.com/linux/ubuntu/gpg | apt-key add - && \
    add-apt-repository "deb [arch=amd64] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" && \
    apt-get update && \
    apt-get install -y docker-ce-cli && \
    rm -rf /var/lib/apt/lists/*

# Install Node.js 18 LTS
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs && \
    npm install -g npm@latest pnpm@latest yarn@latest

# Install Go 1.21
RUN wget https://go.dev/dl/go1.21.5.linux-amd64.tar.gz && \
    tar -C /usr/local -xzf go1.21.5.linux-amd64.tar.gz && \
    rm go1.21.5.linux-amd64.tar.gz
ENV PATH="/usr/local/go/bin:${PATH}"

# Install Rust
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
ENV PATH="/root/.cargo/bin:${PATH}"

# Create workspace directory structure
RUN mkdir -p /workspace/projects \
    /workspace/shared/cache \
    /workspace/shared/tools \
    /workspace/shared/models \
    /workspace/orchestrator/agent-runtime

# Set Python 3.11 as default
RUN update-alternatives --install /usr/bin/python python /usr/bin/python3.11 1 && \
    update-alternatives --install /usr/bin/pip pip /usr/bin/pip3 1

# Install Python AI SDKs
RUN pip install --upgrade pip setuptools wheel && \
    pip install \
    anthropic \
    openai \
    google-generativeai \
    langchain \
    langchain-community \
    transformers \
    torch \
    numpy \
    pandas \
    scikit-learn \
    jupyter \
    ipython

# Install Node.js AI SDKs globally for easy access
RUN npm install -g \
    @anthropic-ai/sdk \
    openai \
    @google/generative-ai \
    langchain \
    @langchain/core \
    @langchain/community

# Install Ollama
RUN curl -fsSL https://ollama.ai/install.sh | sh

# Create a Python virtual environment for project-specific dependencies
RUN python -m venv /workspace/shared/venv
ENV VIRTUAL_ENV=/workspace/shared/venv
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

# Set up shared npm cache
ENV NPM_CONFIG_CACHE=/workspace/shared/cache/npm
ENV PNPM_HOME=/workspace/shared/cache/pnpm
ENV PATH="${PNPM_HOME}:${PATH}"

# Set up Docker socket volume mount point
VOLUME /var/run/docker.sock

# Set up supervisor configuration for managing multiple processes
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Copy startup script
COPY startup.sh /workspace/startup.sh
RUN chmod +x /workspace/startup.sh

# Set working directory
WORKDIR /workspace

# Expose port for agent API server
EXPOSE 3100

# Use supervisor to manage processes
CMD ["/workspace/startup.sh"]