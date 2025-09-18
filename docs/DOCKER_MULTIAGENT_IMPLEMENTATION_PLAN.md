# Complete SpecAgent Implementation Plan
## Multi-Agent Architecture with Hybrid Database System

### Overview
Implement a modular Docker environment with a hybrid database architecture that enables multi-agent AI development with proper isolation, direct database access, and comprehensive artifact management.

## Architecture Summary
- **Hybrid Database**: Core database for app-level data + separate database per project
- **Multi-Agent System**: Orchestrator CLI + isolated agent CLIs using tmux
- **Modular Docker**: Base container with on-demand language/tool installation
- **Direct DB Access**: Agents write directly to their project database

## Phase 1: Database Foundation (Day 1-2)

### 1.1 Core Database Setup
**Location**: `specagent-docker/database/core/`
```sql
-- Core database: specagent_core
-- Contains app-level data shared across projects

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  preferences JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  database_name TEXT NOT NULL, -- e.g., 'project_abc123'
  status TEXT CHECK (status IN ('active', 'archived', 'deleted')),
  created_by TEXT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_models (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('orchestrator', 'agent', 'reviewer')),
  capabilities JSONB,
  cost_per_token DECIMAL
);

CREATE TABLE user_api_keys (
  user_id TEXT REFERENCES users(id),
  provider TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  PRIMARY KEY (user_id, provider)
);

CREATE TABLE learned_patterns (
  id TEXT PRIMARY KEY,
  pattern_type TEXT,
  pattern_data JSONB,
  success_rate DECIMAL,
  usage_count INTEGER DEFAULT 0
);
```

### 1.2 Project Database Template
**Location**: `specagent-docker/database/project/`
```sql
-- Project database template: project_${id}
-- Contains all project-specific data

-- Strategy Cascade (matching UI structure)
CREATE TABLE north_stars (
  id TEXT PRIMARY KEY,
  -- Section 1: Purpose & Context
  why_exists TEXT,
  company_mission TEXT,
  
  -- Section 2: North Star Statement
  metric_statement TEXT NOT NULL,
  value_reasons JSONB,
  
  -- Section 3: Definition of Success
  success_description TEXT,
  target_value DECIMAL,
  time_horizon TEXT,
  
  -- Section 4: Inputs & Drivers
  input_metrics JSONB,
  
  -- Section 5: Strategic Principles
  strategic_principles JSONB,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE prds (
  id TEXT PRIMARY KEY,
  north_star_id TEXT REFERENCES north_stars(id),
  executive_summary TEXT,
  problem_statement TEXT,
  goals_objectives JSONB,
  target_audience TEXT,
  use_cases JSONB,
  requirements JSONB,
  constraints JSONB,
  timeline_milestones JSONB,
  open_questions JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE themes (
  id TEXT PRIMARY KEY,
  prd_id TEXT REFERENCES prds(id),
  title TEXT NOT NULL,
  description TEXT,
  objectives JSONB,
  success_metrics JSONB,
  target_audience TEXT,
  key_features JSONB,
  dependencies JSONB,
  risks JSONB,
  open_questions JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE features (
  id TEXT PRIMARY KEY,
  theme_id TEXT REFERENCES themes(id),
  title TEXT NOT NULL,
  description TEXT,
  user_value TEXT,
  business_value TEXT,
  functional_requirements JSONB,
  non_functional_requirements JSONB,
  dependencies JSONB,
  acceptance_criteria JSONB,
  risks_mitigations JSONB,
  open_questions JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_stories (
  id TEXT PRIMARY KEY,
  feature_id TEXT REFERENCES features(id),
  
  -- 7 sections from UI
  title TEXT NOT NULL,
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')),
  story_points INTEGER,
  assigned_to TEXT,
  
  -- User Story sections
  story_statement TEXT NOT NULL,
  acceptance_criteria JSONB NOT NULL,
  detailed_notes TEXT,
  dependencies JSONB,
  definition_of_done JSONB,
  open_questions JSONB,
  
  status TEXT CHECK (status IN ('backlog', 'todo', 'in_progress', 'review', 'done')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task Management
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  user_story_id TEXT REFERENCES user_stories(id),
  parent_task_id TEXT REFERENCES tasks(id),
  title TEXT NOT NULL,
  description TEXT,
  task_type TEXT CHECK (task_type IN ('implementation', 'review', 'testing', 'documentation')),
  acceptance_criteria JSONB,
  dependencies JSONB,
  priority INTEGER DEFAULT 0,
  status TEXT CHECK (status IN ('pending', 'planning', 'in_progress', 'review', 'completed', 'failed')),
  assigned_orchestrator TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP,
  completed_at TIMESTAMP
);

CREATE TABLE agent_sessions (
  id TEXT PRIMARY KEY,
  task_id TEXT REFERENCES tasks(id),
  agent_model TEXT NOT NULL,
  agent_version TEXT,
  tmux_session_id TEXT,
  status TEXT CHECK (status IN ('initializing', 'running', 'completed', 'failed', 'terminated')),
  context_provided JSONB,
  working_directory TEXT,
  git_branch TEXT,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP
);

CREATE TABLE solutions (
  id TEXT PRIMARY KEY,
  task_id TEXT REFERENCES tasks(id),
  agent_session_id TEXT REFERENCES agent_sessions(id),
  approach_summary TEXT,
  implementation_details JSONB,
  files_changed JSONB,
  git_commit_hash TEXT,
  test_results JSONB,
  performance_metrics JSONB,
  security_considerations JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE solution_reviews (
  id TEXT PRIMARY KEY,
  solution_id TEXT REFERENCES solutions(id),
  reviewer_model TEXT NOT NULL,
  review_type TEXT CHECK (review_type IN ('code_quality', 'security', 'performance', 'architecture')),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  findings JSONB,
  strengths JSONB,
  risks JSONB,
  recommendation TEXT CHECK (recommendation IN ('approve', 'approve_with_changes', 'reject', 'needs_revision')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.3 Database Management Service
```typescript
// services/database-manager/index.ts
class DatabaseManager {
  async createProject(projectId: string) {
    // 1. Create project database
    await adminDb.query(`CREATE DATABASE project_${projectId}`);
    
    // 2. Run project schema migrations
    await this.runProjectMigrations(`project_${projectId}`);
    
    // 3. Register in core database
    await coreDb.query(
      'INSERT INTO projects (id, database_name) VALUES ($1, $2)',
      [projectId, `project_${projectId}`]
    );
  }
  
  async createAgentCredentials(projectId: string, agentId: string) {
    const username = `agent_${agentId}`;
    const password = crypto.randomBytes(32).toString('hex');
    
    // Create limited user for this agent session
    await adminDb.query(`
      CREATE USER ${username} WITH PASSWORD '${password}';
      GRANT CONNECT ON DATABASE project_${projectId} TO ${username};
      GRANT ALL ON SCHEMA public TO ${username};
    `);
    
    return { username, password, database: `project_${projectId}` };
  }
}
```

## Phase 2: Modular Docker Structure (Day 3-4)

### 2.1 Directory Structure
```
specagent-docker/
├── docker-compose.yml          # Main services
├── docker-compose.dev.yml      # Development overrides
├── base/
│   ├── Dockerfile             # Minimal base image
│   └── scripts/
│       ├── detect-languages.sh # Auto-detect project tech
│       └── install-language.sh # Install on demand
├── services/
│   ├── postgres/
│   │   ├── Dockerfile
│   │   └── init-scripts/
│   ├── orchestrator/
│   │   ├── Dockerfile
│   │   ├── cli-wrapper.sh     # Wraps CLI tool with DB access
│   │   └── task-manager.ts    # Task decomposition logic
│   └── agent-runtime/
│       ├── Dockerfile
│       ├── agent-wrapper.sh   # Wraps CLI with limited DB access
│       └── tmux-manager.sh    # Manages agent sessions
└── modules/                    # On-demand installations
    ├── languages/
    │   ├── node/install.sh
    │   ├── python/install.sh
    │   └── go/install.sh
    └── tools/
        ├── claude-cli/install.sh
        ├── aider/install.sh
        └── continue/install.sh
```

### 2.2 Docker Compose Configuration
```yaml
version: '3.8'

services:
  postgres:
    build: ./services/postgres
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/core:/docker-entrypoint-initdb.d
    ports:
      - "5432:5432"

  orchestrator:
    build: ./services/orchestrator
    depends_on:
      - postgres
    environment:
      - DATABASE_URL=postgresql://orchestrator:${DB_PASSWORD}@postgres/specagent_core
      - WORKSPACE_PATH=/workspace
    volumes:
      - ${WORKSPACE_PATH}:/workspace
      - /var/run/docker.sock:/var/run/docker.sock
    ports:
      - "3100:3100"

  agent-runtime:
    build: ./services/agent-runtime
    depends_on:
      - postgres
    volumes:
      - ${WORKSPACE_PATH}:/workspace
    # Multiple instances will be spawned by orchestrator
    deploy:
      replicas: 0  # Start with 0, orchestrator creates as needed

volumes:
  postgres_data:
```

## Phase 3: CLI Integration Layer (Day 5-6)

### 3.1 Orchestrator CLI Wrapper
```bash
#!/bin/bash
# orchestrator/cli-wrapper.sh

# Set up database connections
export CORE_DB="postgresql://orchestrator@postgres/specagent_core"
export PROJECT_DB="postgresql://orchestrator@postgres/project_${PROJECT_ID}"

# Create context file for CLI tool
cat > /tmp/orchestrator-context.json << EOF
{
  "mode": "orchestrator",
  "core_db": "$CORE_DB",
  "project_db": "$PROJECT_DB",
  "workspace": "/workspace"
}
EOF

# Launch CLI tool with custom database commands
claude \
  --custom-tool "db-query:psql -d \$PROJECT_DB -c" \
  --custom-tool "db-core-query:psql -d \$CORE_DB -c" \
  --context-file /tmp/orchestrator-context.json \
  "$@"
```

### 3.2 Agent CLI Wrapper
```bash
#!/bin/bash
# agent-runtime/agent-wrapper.sh

# Limited database access
export PROJECT_DB="postgresql://${DB_USER}:${DB_PASS}@postgres/${DB_NAME}"
export TASK_ID="$1"
export SESSION_ID="$2"

# Create agent context
cat > /tmp/agent-context.json << EOF
{
  "mode": "agent",
  "task_id": "$TASK_ID",
  "session_id": "$SESSION_ID",
  "project_db": "$PROJECT_DB",
  "workspace": "/workspace/projects/${PROJECT_ID}/agents/${SESSION_ID}"
}
EOF

# Launch in isolated tmux session
tmux new-session -d -s "agent_${SESSION_ID}" "
  claude \
    --custom-tool 'db-query:psql -d \$PROJECT_DB -c' \
    --context-file /tmp/agent-context.json \
    --mode agent
"
```

### 3.3 Dynamic Language Installation
```bash
#!/bin/bash
# base/scripts/detect-languages.sh

detect_project_languages() {
  local project_path=$1
  local languages=()
  
  # Node.js detection
  if [[ -f "$project_path/package.json" ]]; then
    languages+=("node")
    # Check specific version
    if grep -q '"node":' "$project_path/package.json"; then
      NODE_VERSION=$(grep '"node":' "$project_path/package.json" | sed 's/.*"node": *"\([^"]*\)".*/\1/')
    fi
  fi
  
  # Python detection
  if [[ -f "$project_path/requirements.txt" ]] || [[ -f "$project_path/pyproject.toml" ]]; then
    languages+=("python")
  fi
  
  # Go detection
  if [[ -f "$project_path/go.mod" ]]; then
    languages+=("go")
  fi
  
  echo "${languages[@]}"
}

# Install only what's needed
for lang in $(detect_project_languages /workspace); do
  /modules/languages/$lang/install.sh
done
```

## Phase 4: Electron Integration (Day 7-8)

### 4.1 Update Environment Client
```typescript
// packages/main/src/services/environment-client.ts
export class EnvironmentClient {
  private dbManager: DatabaseManager;
  
  async createProject(projectData: any) {
    // 1. Create project in core DB
    const project = await this.coreDb.createProject(projectData);
    
    // 2. Create project database
    await this.dbManager.createProject(project.id);
    
    // 3. Initialize with UI artifacts if provided
    if (projectData.northStar) {
      await this.saveArtifact(project.id, 'north_star', projectData.northStar);
    }
    
    return project;
  }
  
  async startAgentSession(projectId: string, taskId: string, agentModel: string) {
    // 1. Get agent credentials
    const creds = await this.dbManager.createAgentCredentials(projectId, sessionId);
    
    // 2. Start agent container with credentials
    const container = await this.docker.createContainer({
      Image: 'specagent/agent-runtime',
      Env: [
        `DB_USER=${creds.username}`,
        `DB_PASS=${creds.password}`,
        `DB_NAME=${creds.database}`,
        `PROJECT_ID=${projectId}`,
        `TASK_ID=${taskId}`,
        `AGENT_MODEL=${agentModel}`
      ]
    });
    
    await container.start();
    return { sessionId, container: container.id };
  }
}
```

### 4.2 IPC Handlers for Artifacts
```typescript
// packages/main/src/ipc/artifacts.ipc.ts
ipcMain.handle('artifacts:save', async (event, { projectId, type, data }) => {
  const projectDb = await dbManager.getProjectConnection(projectId);
  
  switch (type) {
    case 'user_story':
      return await projectDb.query(`
        INSERT INTO user_stories (
          title, story_statement, acceptance_criteria,
          detailed_notes, dependencies, definition_of_done,
          open_questions
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
      `, [
        data.title,
        data.storyStatement,
        JSON.stringify(data.acceptanceCriteria),
        data.detailedNotes,
        JSON.stringify(data.dependencies),
        JSON.stringify(data.definitionOfDone),
        JSON.stringify(data.openQuestions)
      ]);
  }
});
```

## Phase 5: Setup & Deployment (Day 9-10)

### 5.1 Installation Script
```bash
#!/bin/bash
# install.sh

echo "🚀 SpecAgent Docker Setup"

# 1. Check prerequisites
check_docker() {
  if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker Desktop."
    exit 1
  fi
}

# 2. Build images
build_images() {
  echo "📦 Building Docker images..."
  docker-compose build
}

# 3. Initialize databases
init_databases() {
  echo "🗄️ Initializing databases..."
  docker-compose up -d postgres
  sleep 5
  docker-compose exec postgres psql -U postgres -c "CREATE DATABASE specagent_core"
  docker-compose exec postgres psql -U postgres -d specagent_core -f /docker-entrypoint-initdb.d/schema.sql
}

# 4. Start services
start_services() {
  echo "🏃 Starting services..."
  docker-compose up -d
}

# 5. Health check
health_check() {
  echo "🏥 Running health checks..."
  curl -f http://localhost:3100/health || exit 1
}

# Run setup
check_docker
build_images
init_databases
start_services
health_check

echo "✅ SpecAgent is ready!"
```

### 5.2 Quick Start Guide
```markdown
# SpecAgent Quick Start

1. **Install**: `./install.sh`
2. **Create Project**: Use Electron UI
3. **Define User Story**: Fill in 7 sections in UI
4. **Execute**: Click "Start Agents"
5. **Review**: Compare solutions from different agents
6. **Deploy**: Choose best solution

## Architecture
- Core DB: App settings, user preferences, project registry
- Project DBs: Isolated data per project
- Agents: Direct DB write access to their project
- Orchestrator: Manages everything
```

## Key Benefits
1. **Hybrid Database**: Clean separation of concerns
2. **Direct DB Access**: No complex wrappers for agents
3. **Multi-Agent**: Parallel execution, different models
4. **UI Alignment**: Database schema matches UI exactly
5. **Modular Docker**: Install only what's needed
6. **Complete Audit Trail**: Every decision recorded

## Implementation Timeline
- **Day 1-2**: Database foundation
- **Day 3-4**: Modular Docker structure
- **Day 5-6**: CLI integration layer
- **Day 7-8**: Electron integration
- **Day 9-10**: Setup & deployment

This integrated plan provides a production-ready multi-agent system with proper isolation and direct database access.