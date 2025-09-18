# Docker-Electron Integration Plan for AI Agents

## Overview
Create a hybrid containerized development environment with git-based agent isolation that ships with the Electron app. Supports multiple projects efficiently through a single base container with project namespaces and optional isolation.

## Architecture

### Core Components

#### 1. Docker Integration Layer
- **Docker Management Service** (`packages/main/src/services/docker.ts`)
  - Check if Docker is installed/running
  - Build and manage base container
  - Handle project-specific containers when needed
  - Stream container logs to Electron

- **Base Development Container** (`docker/base/`)
  - All AI SDKs pre-installed (Anthropic, OpenAI, Google, Ollama)
  - Common development tools (git, node, python, go, rust)
  - Docker-in-Docker capability for nested isolation
  - Shared tool cache system

#### 2. Multi-Project Management

##### Project Registry (`packages/main/src/services/project-registry.ts`)
```typescript
interface Project {
  id: string;
  name: string;
  path: string;
  type: 'greenfield' | 'brownfield';
  containerStrategy: 'shared' | 'isolated';
  dependencies: DependencyMap;
  status: 'active' | 'sleeping' | 'archived';
  lastActive: Date;
  resourceLimits?: ResourceConfig;
}
```

##### Container Structure
```
/workspace
├── projects/
│   ├── project-a/
│   │   ├── main/
│   │   ├── agents/
│   │   │   ├── claude/
│   │   │   ├── gpt4/
│   │   │   └── gemini/
│   │   └── .specagent/
│   │
│   ├── project-b/
│   │   └── ... (same structure)
│   │
│   └── project-c/
│       └── ... (isolated container)
│
├── shared/
│   ├── cache/
│   ├── tools/
│   └── models/
│
└── orchestrator/
    └── agent-runtime/
```

##### Project States & Transitions
- **Active**: Full resources, agents running
- **Sleeping**: State saved, minimal resources
- **Archived**: Backed up, removed from container
- **Transitions**: Automatic based on usage patterns

#### 3. Smart Resource Management

##### Resource Controller (`packages/main/src/services/resource-controller.ts`)
```yaml
# Default resource allocation
base_container:
  memory: 4GB
  cpu: 2
  
per_project:
  active:
    memory: 2GB
    cpu_shares: 1024
  sleeping:
    memory: 100MB
    cpu_shares: 100
    
policies:
  max_active_projects: 3
  auto_sleep_after: 30m
  archive_after: 30d
```

##### Isolation Strategies
1. **Namespace Isolation** (Default)
   - Linux namespaces for process isolation
   - Shared base libraries
   - Project-specific overlays

2. **Full Container Isolation** (On-demand)
   - Separate container per project
   - Complete dependency isolation
   - Higher resource usage

#### 4. Project Onboarding System

##### Greenfield Projects
- Template selection with multi-project awareness
- Automatic namespace setup
- Shared dependency optimization

##### Brownfield Projects
- **Enhanced Analyzer** (`packages/main/src/services/project-analyzer.ts`)
  - Detect conflicts with existing projects
  - Suggest isolation level
  - Dependency compatibility matrix

- **Import Strategies**:
  1. **Shared Container** (default): Light isolation
  2. **Isolated Container**: For conflicts/special needs
  3. **Hybrid**: Start shared, isolate if needed

- **Incremental Adoption Phases**:
  1. Read-only analysis and suggestions
  2. Isolated feature development
  3. Refactoring assistance
  4. Full integration

- **Smart Container Generation**:
  - Analyze existing Dockerfile/docker-compose
  - Extend rather than replace
  - Multi-language support detection
  - Preserve existing workflows

#### 5. Enhanced UI Components

##### Project Switcher
```
┌─ SpecAgent ─────────────────────┐
│ Projects          Resources   ⚙️ │
├─────────────────────────────────┤
│ 🟢 project-nexus    2.1GB  45% │
│    3 agents • 2h active         │
│                                 │
│ 🟡 e-commerce-app   0.1GB   3% │
│    sleeping • resume →          │
│                                 │
│ 🔵 ml-pipeline     isolated  🐳 │
│    1 agent • custom deps        │
│                                 │
│ + New Project                   │
└─────────────────────────────────┘
```

##### Project Dashboard
- Resource usage per project
- Agent activity across projects
- Quick switch with state preservation
- Bulk operations (archive, export)

#### 6. Git Worktree Management (Enhanced)
- **Per-Project Worktrees**
  ```
  /projects/project-a/agents/
  ├── claude/  (branch: project-a/claude-task-123)
  ├── gpt4/    (branch: project-a/gpt4-task-123)
  └── gemini/  (branch: project-a/gemini-task-123)
  ```

- **Cross-Project Intelligence**
  - Agents can reference solutions from other projects
  - Shared learning repository
  - Pattern recognition across projects

#### 7. Agent Communication (Multi-Project)
- **Unified API Gateway** (`/api/projects/:projectId/agents/:agentId`)
- **Project Context Injection**
- **Resource-Aware Scheduling**
- **Cross-Project Agent Collaboration**

## Implementation Steps

### Phase 1: Foundation (Week 1-2)
1. **Create Multi-Project Foundation**
   - [ ] Project registry implementation
   - [ ] Resource controller
   - [ ] State management system
   - [ ] Project switching logic

2. **Build Container Architecture**
   - [ ] Base container with namespace support
   - [ ] Docker-in-Docker for isolation
   - [ ] Project-specific overlay system
   - [ ] Shared cache management

### Phase 2: Core Features (Week 3-4)
3. **Implement Project Lifecycle**
   - [ ] Create/import project flows
   - [ ] State transitions (active/sleep/archive)
   - [ ] Resource allocation/deallocation
   - [ ] Backup and restore

4. **Enhanced Git Management**
   - [ ] Multi-project worktree system
   - [ ] Cross-project branch naming
   - [ ] Centralized git server option
   - [ ] Project-specific git configs

### Phase 3: Agent Integration (Week 5-6)
5. **Update Agent System**
   - [ ] Project-aware agents
   - [ ] Resource-limited execution
   - [ ] Cross-project learning
   - [ ] Performance monitoring

6. **Agent Providers**
   - [ ] Update Anthropic provider for container communication
   - [ ] Update OpenAI provider
   - [ ] Update Google provider
   - [ ] Update Ollama provider
   - [ ] Implement streaming responses

### Phase 4: UI/UX (Week 7-8)
7. **UI/UX Implementation**
   - [ ] Project switcher component
   - [ ] Resource monitoring dashboard
   - [ ] Multi-project timeline view
   - [ ] Bulk management tools
   - [ ] Onboarding wizard

### Phase 5: Optimization (Week 9-10)
8. **Optimization Phase**
   - [ ] Dependency deduplication
   - [ ] Intelligent caching
   - [ ] Predictive project loading
   - [ ] Resource usage analytics

## Advanced Features

### Project Templates & Sharing
```yaml
# .specagent/project-template.yml
template:
  name: "microservices-starter"
  base_projects:
    - api-gateway
    - auth-service
    - user-service
  shared_deps: true
  orchestration: kubernetes
```

### Cross-Project Operations
- Compare implementations across projects
- Share agent learnings
- Bulk refactoring
- Portfolio-level analytics

### Enterprise Features
- Project access control
- Team workspaces
- Centralized configuration
- Audit logging

## Technical Details

### Container Management
- **Base Image**: Ubuntu 22.04 with development tools
- **Language Support**: Node.js 18+, Python 3.11+, Go 1.21+, Rust latest
- **AI SDKs**: Pre-installed and configured
- **Caching**: Multi-layer caching for fast builds

### Security
- **Isolation**: Linux namespaces and cgroups
- **Secrets**: Per-project encrypted storage
- **Network**: Isolated network per project
- **Scanning**: Automated vulnerability scanning

### Performance Targets
- **Project Switch**: <100ms
- **Container Start**: <5s (cold), <1s (warm)
- **Memory Overhead**: <100MB per sleeping project
- **Agent Response**: <200ms latency

### Compatibility
- **Platforms**: macOS, Windows (WSL2), Linux
- **Docker**: 20.10+ required
- **Electron**: 25+ required
- **Node.js**: 18+ required

## Benefits
- **Efficient**: Single container serves multiple projects
- **Flexible**: Isolate when needed
- **Fast**: Instant project switching
- **Scalable**: Handles 10+ projects easily
- **Intelligent**: Cross-project learning
- **Non-invasive**: Works with existing projects

## Challenges & Mitigations
1. **Docker Requirement**
   - Clear installation guide
   - Automated Docker Desktop installation
   - Fallback to cloud containers (future)

2. **Resource Management**
   - Smart sleeping/waking algorithms
   - User-configurable limits
   - Resource usage warnings

3. **Complexity**
   - Progressive disclosure UI
   - Sensible defaults
   - Comprehensive documentation

## Success Metrics
- Project switch time <100ms
- Support 10+ concurrent projects
- <5% CPU overhead when idle
- 95% user satisfaction score
- Zero data loss on crashes

## Future Enhancements
1. Cloud container support
2. Distributed agent execution
3. Team collaboration features
4. AI model fine-tuning per project
5. Automated dependency updates