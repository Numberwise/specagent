# Implementation Plan: Separated Docker Architecture for SpecAgent

## Overview
Transform SpecAgent into a lightweight Electron orchestration app that manages a separate, pre-configured Docker environment. Users get the full power of containerized development without the complexity.

## Architecture Changes

**From**: Embedded Docker in Electron (heavy, complex)
**To**: Electron + External Docker Environment (clean, flexible)

```
┌─────────────────────┐     HTTP/WS      ┌──────────────────────┐
│  SpecAgent Electron │ ←-------------→  │  Docker Environment  │
│  - Project Mgmt UI  │                  │  - AI SDKs           │
│  - Orchestration    │                  │  - Agent Server      │
│  - Planning Tools   │                  │  - Dev Tools         │
└─────────────────────┘                  └──────────────────────┘
         ↓                                          ↓
    Browser/IDE                              Your Projects
```

## Phase 1: Repository Restructuring (Week 1)

### 1.1 Create Separate Docker Repository
```
specagent-docker/
├── Dockerfile
├── docker-compose.yml
├── agent-server/
│   ├── package.json
│   ├── server.js
│   └── agents/
├── scripts/
│   ├── install.sh
│   ├── health-check.sh
│   └── update.sh
└── config/
    ├── supervisord.conf
    └── default-env
```

### 1.2 Simplify Main Repository
- Remove `docker/` directory from Electron app
- Keep only Docker client communication code
- Update services to use HTTP/WebSocket instead of direct Docker API

### 1.3 Update Docker Image
- Publish to Docker Hub: `specagent/runtime:latest`
- Include all optimizations and pre-configurations
- Version tagging for updates

## Phase 2: Installation Wizard (Week 2)

### 2.1 First-Run Detection
```typescript
// packages/main/src/services/setup-wizard.ts
interface SetupState {
  dockerInstalled: boolean;
  dockerRunning: boolean;
  environmentInstalled: boolean;
  apiKeysConfigured: boolean;
  workspaceSelected: boolean;
}
```

### 2.2 Wizard UI Components
```typescript
// packages/renderer/src/components/SetupWizard/
├── DockerCheck.tsx      // Detect/install Docker Desktop
├── EnvironmentSetup.tsx // Pull and start SpecAgent container
├── ApiKeyConfig.tsx     // Configure AI services
├── WorkspaceSelect.tsx  // Choose project directory
└── SetupComplete.tsx    // Success + quick tutorial
```

### 2.3 Installation Script
```bash
#!/bin/bash
# Embedded in Electron, executed with user permission

# 1. Check Docker
if ! command -v docker &> /dev/null; then
    echo "DOCKER_NOT_FOUND"
    exit 1
fi

# 2. Pull SpecAgent image
docker pull specagent/runtime:latest

# 3. Create local config directory
mkdir -p ~/.specagent/{config,workspace,logs}

# 4. Start environment
docker run -d \
  --name specagent-runtime \
  -p 3100:3100 \
  -v ~/.specagent:/config \
  -v ~/Projects:/workspace \
  --restart unless-stopped \
  specagent/runtime:latest

# 5. Wait for healthy
./health-check.sh
```

## Phase 3: Core Service Updates (Week 3)

### 3.1 Replace Docker Service with HTTP Client
```typescript
// packages/main/src/services/environment-client.ts
class EnvironmentClient {
  private baseUrl = 'http://localhost:3100';
  
  async checkHealth(): Promise<HealthStatus> {
    try {
      const res = await fetch(`${this.baseUrl}/health`);
      return res.json();
    } catch (error) {
      return { healthy: false, error: 'Container not running' };
    }
  }
  
  async createAgentSession(projectId: string, agent: string) {
    // HTTP instead of Docker API
  }
}
```

### 3.2 Update IPC Handlers
- Remove direct Docker dependencies
- Use HTTP/WebSocket for all container communication
- Simplified error handling (container running or not)

### 3.3 Project Registry Updates
- Store projects in Electron app database
- Mount project directories into container as needed
- No complex container-per-project management

## Phase 4: UI Components (Week 4)

### 4.1 Environment Status Bar
```typescript
// Bottom status bar component
<StatusBar>
  <EnvironmentStatus /> // Green/Red dot + "Environment Ready"
  <PortMonitor />      // "3 services running on ports 3000, 3001, 8080"
  <QuickActions />     // "Open Terminal" | "View Logs"
</StatusBar>
```

### 4.2 Simplified Project Switcher
```typescript
// Header dropdown
<ProjectSwitcher>
  <CurrentProject />
  <RecentProjects />
  <Divider />
  <NewProject />
  <ImportProject />
</ProjectSwitcher>
```

### 4.3 Environment Dashboard
```typescript
// New route: /environment
<EnvironmentDashboard>
  <ContainerHealth />
  <RunningServices />  // What's running on which ports
  <AgentSessions />    // Active AI agent sessions
  <ResourceUsage />    // Memory/CPU graphs
  <Logs />            // Streaming container logs
</EnvironmentDashboard>
```

## Phase 5: Developer Experience (Week 5)

### 5.1 Quick Actions
- "Open in Browser" - detects running services and opens browser
- "Open Terminal" - opens terminal in container context
- "View Logs" - streaming log viewer
- "Restart Environment" - one-click container restart

### 5.2 Port Detection & Management
```typescript
// Automatically detect what's running
interface RunningService {
  port: number;
  name: string;  // Detected from process or package.json
  url: string;
  status: 'running' | 'starting' | 'error';
}
```

### 5.3 Smart Notifications
- "Dev server started on port 3000 [Open]"
- "Build completed successfully"
- "TypeScript errors detected [View]"

## Phase 6: Production Polish (Week 6)

### 6.1 Auto-Updates
```typescript
// Check for environment updates
async checkForUpdates() {
  const latest = await getLatestVersion();
  if (latest > current) {
    showNotification('Environment update available [Update Now]');
  }
}
```

### 6.2 Backup & Restore
- Export project configurations
- Backup API keys securely
- Quick environment reset option

### 6.3 Troubleshooting Tools
- "Diagnose Issues" button
- Common fixes automation
- Direct links to documentation

## Migration Path

### For Existing Implementation:
1. Move Docker files to new repository
2. Update services to use HTTP client
3. Add setup wizard for new users
4. Existing users continue working (backwards compatible)

### Key Changes:
- `dockerService.ts` → `environmentClient.ts`
- Direct Docker API → HTTP/WebSocket API
- Embedded containers → External Docker environment
- Complex resource management → Simple running/not running

## Benefits of Separated Architecture:

1. **Lighter Electron App**
   - Faster startup
   - Smaller download size
   - Less memory usage

2. **Better Developer Experience**
   - Use any browser/IDE
   - Standard Docker tools work
   - Easy to debug/modify

3. **Easier Maintenance**
   - Update environment independently
   - Simpler error handling
   - Clear separation of concerns

4. **More Flexible**
   - Users can customize Docker setup
   - Works with existing Docker workflows
   - Can run multiple instances

## Success Metrics:
- Setup wizard completion rate >90%
- Environment health check always visible
- Zero Docker knowledge required for basic use
- 5-minute setup time for new users
- Existing features continue working

## Next Steps:
1. Create `specagent-docker` repository
2. Build and publish Docker image
3. Implement setup wizard
4. Update services to use HTTP client
5. Add environment monitoring UI
6. Test with fresh installs

## Technical Decisions:

### Docker-First Approach:
- Focus on Docker Desktop for v1.0
- Podman support can be added later if demand exists
- 90% of target users already have Docker

### Communication Protocol:
- HTTP/REST for commands
- WebSocket for streaming (logs, progress)
- JSON for all data exchange

### Security:
- API keys stored in Electron app (encrypted)
- Passed to container via environment variables
- No secrets in Docker image

### Updates:
- Electron app checks for Docker image updates
- One-click update process
- Automatic backup before updates

## Risk Mitigation:

### Docker Not Installed:
- Clear instructions with download link
- Platform-specific guides
- Fallback to cloud option (future)

### Container Crashes:
- Auto-restart policy
- Clear error messages
- One-click reset option

### Port Conflicts:
- Configurable port ranges
- Automatic port detection
- Clear conflict resolution UI

## Timeline Summary:
- **Week 1**: Repository restructuring
- **Week 2**: Installation wizard
- **Week 3**: Core service updates  
- **Week 4**: UI components
- **Week 5**: Developer experience
- **Week 6**: Production polish

Total: 6 weeks to production-ready separated architecture