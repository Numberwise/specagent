# PostgreSQL Implementation Documentation

## Overview

We've successfully implemented an embedded PostgreSQL architecture for SpecAgent, where each project has its own self-contained PostgreSQL instance. This ensures complete project portability and isolation.

## What We've Built

### 1. Project Management System

#### ProjectManager (`packages/main/src/services/project/project-manager.ts`)
- Manages project lifecycle (create, open, close)
- Maintains app-wide configuration in userData directory
- Tracks recent projects
- Handles project initialization with proper directory structure
- Integrates with DatabaseService for automatic database setup

#### ProjectAPI (`packages/main/src/services/project/project.api.ts`)
- IPC handlers for project operations
- Maintains backward compatibility with existing project store
- Provides methods for:
  - Listing projects
  - Checking project state
  - Initializing new projects
  - Opening existing projects
  - Folder selection dialog

### 2. Database Architecture

#### DatabaseService (`packages/main/src/services/database/database-service.ts`)
- High-level service managing database connections
- Handles Prisma client lifecycle
- Automatically detects if PostgreSQL is available in development
- Falls back to MockPostgresManager when PostgreSQL not installed
- Creates schema with pgvector support for AI embeddings

#### PostgresManager (`packages/main/src/services/database/postgres-manager.ts`)
- Manages embedded PostgreSQL instances
- Each project gets its own PostgreSQL instance on a unique port
- Handles:
  - Database initialization with initdb
  - Starting/stopping PostgreSQL processes
  - Port allocation (5432-5532 range)
  - Connection string generation
  - Proper cleanup on shutdown

#### MockPostgresManager (`packages/main/src/services/database/mock-postgres-manager.ts`)
- Development-only fallback when PostgreSQL isn't installed
- Simulates PostgreSQL operations without actual database
- Allows UI testing without full database setup

### 3. Database Schema

The schema includes:
```sql
-- Main specs table with vector support
CREATE TABLE specs (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    markdown_path TEXT NOT NULL,
    parent_id TEXT,
    metadata JSONB DEFAULT '{}',
    embedding vector(1536),  -- pgvector for AI embeddings
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
)

-- Relationships between specs
CREATE TABLE spec_relationships (
    id TEXT PRIMARY KEY,
    from_spec_id TEXT NOT NULL,
    to_spec_id TEXT NOT NULL,
    relationship_type TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_spec_id) REFERENCES specs(id) ON DELETE CASCADE,
    FOREIGN KEY (to_spec_id) REFERENCES specs(id) ON DELETE CASCADE
)

-- Sync state tracking
CREATE TABLE sync_state (
    id TEXT PRIMARY KEY,
    spec_id TEXT NOT NULL,
    field_name TEXT NOT NULL,
    last_sync TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    checksum TEXT NOT NULL,
    FOREIGN KEY (spec_id) REFERENCES specs(id) ON DELETE CASCADE
)
```

### 4. UI Integration

#### ProjectSwitcher Component Updates
- Added "Open Project" button
- Modal for folder selection
- Shows project initialization state
- Initialize button for new projects
- Proper error handling

### 5. Project Structure

Each SpecAgent project follows this structure:
```
project-folder/
├── .superspec/          # Local data (gitignored)
│   ├── postgres/
│   │   ├── data/       # PostgreSQL data directory
│   │   └── config.json # Database connection config
│   ├── cache/          # Application cache
│   └── config.json     # Project configuration
└── specs/              # Specification documents (NOT gitignored)
    ├── northstar/      # High-level vision specs
    ├── prd/           # Product requirement documents
    ├── theme/         # Design themes
    ├── feature/       # Feature specifications
    └── story/         # User stories
```

## Current State

1. **Project Management**: Fully functional project creation, opening, and switching
2. **Database Setup**: Mock implementation for development, ready for real PostgreSQL
3. **UI Integration**: Basic project selection UI implemented
4. **Schema**: PostgreSQL schema with pgvector support defined

## Next Steps (Detailed)

### 1. PostgreSQL Binary Bundling (Immediate Priority)
**Goal**: Bundle PostgreSQL binaries with the Electron app

**Tasks**:
- Download PostgreSQL 16.x binaries for each platform
- Extract minimal required files (postgres, initdb, pg_ctl, psql)
- Include pgvector extension
- Update electron-builder config to include binaries
- Test binary execution from packaged app

**Resources**:
- PostgreSQL binary downloads: https://www.postgresql.org/download/
- pgvector releases: https://github.com/pgvector/pgvector/releases

### 2. Complete Project Initialization Flow
**Goal**: Polished UI for project setup

**Tasks**:
- Create dedicated project initialization screen
- Add project name input validation
- Show initialization progress (creating folders, setting up database)
- Handle initialization errors gracefully
- Add project type selection (if needed)
- Implement project deletion/archiving

### 3. Spec Service Layer
**Goal**: Build the service to manage specifications

**Tasks**:
- Create SpecService class for CRUD operations
- Implement Markdown file watching
- Build bi-directional sync (Markdown ↔ Database)
- Add spec validation and parsing
- Implement spec relationships management
- Create spec search functionality

### 4. Vector Embedding Service
**Goal**: Enable AI-powered search and relationships

**Tasks**:
- Integrate OpenAI/Anthropic for embeddings generation
- Create embedding pipeline for new/updated specs
- Implement vector similarity search
- Build intelligent spec recommendations
- Add semantic search capabilities

### 5. Testing & Production Readiness
**Goal**: Ensure reliability and performance

**Tasks**:
- Add unit tests for all services
- Create integration tests for project lifecycle
- Test PostgreSQL binary execution on all platforms
- Implement proper error handling and recovery
- Add performance monitoring
- Create backup/restore functionality

## Architecture Benefits

1. **Complete Isolation**: Each project has its own database instance
2. **Portability**: Projects can be moved between machines
3. **No Conflicts**: Multiple projects can run simultaneously
4. **Version Control Friendly**: Only specs folder needs to be in git
5. **AI-Ready**: pgvector support built into schema
6. **Offline-First**: Everything runs locally

## Development Setup

To work on this project:

1. PostgreSQL is optional in development (mock manager handles it)
2. Run `pnpm dev` to start development
3. Use the "Open Project" button to test project initialization
4. Check logs for database operations

## Production Considerations

1. **Binary Size**: PostgreSQL adds ~50MB per platform
2. **Security**: Each database has unique password
3. **Performance**: Consider connection pooling for heavy usage
4. **Backup**: Implement automated backup strategy
5. **Migration**: Plan for schema evolution