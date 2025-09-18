# UI Implementation Plan: SpecAgent Docker Integration

## Overview
With the backend infrastructure complete, we need to create UI components that make the Docker environment transparent to users while providing powerful development features.

## Phase 1: Setup Wizard UI (Week 1)

### 1.1 Setup Wizard Components
Create a multi-step wizard that guides users through environment setup:

```
packages/renderer/src/components/SetupWizard/
├── SetupWizard.tsx          // Main wizard container
├── SetupWizard.module.css   // Wizard styling
├── steps/
│   ├── Welcome.tsx          // Introduction and overview
│   ├── DockerCheck.tsx      // Check/install Docker
│   ├── EnvironmentSetup.tsx // Install SpecAgent environment
│   ├── ApiKeyConfig.tsx     // Configure AI services
│   ├── WorkspaceSelect.tsx  // Choose project directory
│   └── Complete.tsx         // Success and next steps
└── index.ts                 // Exports
```

### 1.2 Wizard Features
- **Progress indicator**: Shows current step
- **Skip option**: For experienced users
- **Error recovery**: Clear messages and retry options
- **Background tasks**: Installation happens without blocking UI
- **Platform-specific**: Different instructions for Mac/Windows/Linux

### 1.3 IPC Handlers
```typescript
// packages/main/src/ipc/setup.ipc.ts
- 'setup:checkState' → Check Docker/environment status
- 'setup:installDocker' → Open Docker download page
- 'setup:installEnvironment' → Run installation script
- 'setup:saveConfig' → Save API keys and workspace
- 'setup:skip' → Mark wizard as skipped
```

## Phase 2: Environment Status Components (Week 2)

### 2.1 Status Bar Component
Add to bottom of app window:

```typescript
// packages/renderer/src/components/StatusBar/
├── StatusBar.tsx
├── StatusBar.module.css
├── EnvironmentStatus.tsx    // Green/yellow/red indicator
├── PortMonitor.tsx         // Shows active services
└── QuickActions.tsx        // Common actions dropdown
```

Features:
- **Live status**: Updates every 30 seconds
- **Click for details**: Opens environment dashboard
- **Port detection**: "3 services on ports 3000, 8080, 9000"
- **Quick actions**: Restart, view logs, open terminal

### 2.2 Environment Store
```typescript
// packages/renderer/src/stores/environmentStore.ts
interface EnvironmentState {
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  services: {
    docker: boolean;
    container: boolean;
    agentApi: boolean;
    ollama: boolean;
  };
  runningPorts: RunningService[];
  lastCheck: Date;
}
```

## Phase 3: Project Management UI (Week 3)

### 3.1 Project Switcher
Replace logo in header with project dropdown:

```typescript
// packages/renderer/src/components/ProjectSwitcher/
├── ProjectSwitcher.tsx
├── ProjectSwitcher.module.css
├── ProjectList.tsx          // Recent projects
├── NewProjectModal.tsx      // Create/import project
└── ProjectIcon.tsx          // Project type indicator
```

Features:
- **Current project**: Shows active project name
- **Quick switch**: Recent projects with keyboard shortcuts
- **Resource indicators**: Memory/CPU usage per project
- **Status badges**: Active/sleeping/archived

### 3.2 Project Store
```typescript
// packages/renderer/src/stores/projectStore.ts
interface ProjectState {
  current: Project | null;
  recent: Project[];
  all: Project[];
  creating: boolean;
  switching: boolean;
}
```

## Phase 4: Environment Dashboard (Week 4)

### 4.1 New Route
Add `/environment` route:

```typescript
// packages/renderer/src/routes/Environment/
├── Environment.tsx
├── Environment.module.css
├── panels/
│   ├── HealthOverview.tsx   // Service status grid
│   ├── RunningServices.tsx  // Port-to-service mapping
│   ├── ResourceUsage.tsx    // Memory/CPU graphs
│   ├── ContainerLogs.tsx    // Streaming log viewer
│   └── Configuration.tsx    // API keys, workspace
```

### 4.2 Features
- **Service Grid**: Visual status of all services
- **Port Scanner**: Auto-detect what's running
- **Resource Monitoring**: Real-time graphs
- **Log Streaming**: Filtered, searchable logs
- **Quick Actions**: Restart, rebuild, update

## Phase 5: Integration Enhancements (Week 5)

### 5.1 AI Agent Updates
Update agent competition to show container status:

```typescript
// In Agent Competition view
<AgentStatus>
  <ContainerHealth />
  <TokenUsage />
  <StreamingOutput />
</AgentStatus>
```

### 5.2 Quick Launch Actions
Add throughout UI:

- **"Open in Browser"** buttons next to running services
- **"Open Terminal"** in project context menus  
- **"View Logs"** when errors occur
- **"Restart Environment"** in status bar

### 5.3 Smart Notifications
```typescript
// Notification types
- "Dev server started on port 3000 [Open]"
- "Build completed with 3 warnings [View]"
- "Environment update available [Update]"
- "Container stopped unexpectedly [Restart]"
```

## Implementation Order

### Week 1: Setup Wizard
1. Create wizard components and flow
2. Add IPC handlers for setup operations
3. Test first-run experience
4. Handle edge cases (Docker not installed, etc.)

### Week 2: Status Components  
1. Build status bar with live updates
2. Create environment store
3. Add health monitoring
4. Implement quick actions

### Week 3: Project Management
1. Replace header logo with project switcher
2. Create project management modals
3. Add project store
4. Test project switching

### Week 4: Environment Dashboard
1. Create new route and navigation
2. Build dashboard panels
3. Add log streaming
4. Implement resource monitoring

### Week 5: Polish & Integration
1. Update existing features
2. Add smart notifications
3. Create keyboard shortcuts
4. Final testing and refinement

## Technical Considerations

### State Management
- Use Zustand stores for environment and project state
- Real-time updates via IPC events
- Optimistic UI updates for better UX

### Performance
- Debounce health checks
- Virtual scrolling for logs
- Lazy load dashboard components
- Cache project metadata

### Error Handling
- Graceful degradation if Docker not available
- Clear error messages with solutions
- Retry mechanisms for transient failures
- Fallback to manual setup

### Accessibility
- Keyboard navigation for all features
- Screen reader support
- High contrast mode compatibility
- Clear focus indicators

## Success Metrics

1. **Setup Completion**: >90% of users complete wizard
2. **Environment Uptime**: >99% healthy status
3. **Project Switch Time**: <2 seconds
4. **User Satisfaction**: No Docker knowledge required

## Migration Strategy

### For Existing Users
1. Detect existing Docker setup
2. Skip wizard if environment healthy
3. Migrate settings automatically
4. Show "What's New" dialog

### Backwards Compatibility
- Old Docker integration continues working
- Gradual migration to new architecture
- Feature flags for rollout
- Clear upgrade path

## Future Enhancements

### Phase 6: Advanced Features
- **Cloud Environments**: Remote Docker hosts
- **Team Sync**: Shared project configurations  
- **Custom Images**: User-defined Dockerfiles
- **Plugin System**: Extend environment capabilities

### Phase 7: Developer Tools
- **Performance Profiler**: Container resource analysis
- **Dependency Scanner**: Security vulnerabilities
- **Build Cache**: Shared between projects
- **Test Runner**: Integrated test execution

## Risk Mitigation

### Docker Desktop Licensing
- Clear messaging about Docker requirements
- Links to Docker pricing for businesses
- Future: Podman support as alternative

### Performance Impact
- Lightweight status checks
- Optional features can be disabled
- Resource limits enforced
- Background operations

### User Confusion
- Progressive disclosure of features
- Comprehensive help documentation
- In-app tutorials
- Community support channels