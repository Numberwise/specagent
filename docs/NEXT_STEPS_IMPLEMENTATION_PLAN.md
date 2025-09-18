# Next Steps Implementation Plan

## 1. PostgreSQL Binary Packaging

### Current Approach
PostgreSQL binaries will be **bundled with the app**, not downloaded per project.

### Implementation:
```
SpecAgent.app/
└── Contents/
    └── Resources/
        └── postgres/
            ├── bin/
            │   ├── postgres
            │   ├── initdb
            │   ├── pg_ctl
            │   ├── pg_isready
            │   └── psql
            ├── lib/
            │   ├── libpq.dylib
            │   └── vector.so (pgvector extension)
            └── share/
                └── postgresql/
```

### Benefits:
- **One-time download**: Users download the app with everything included
- **Offline capable**: No internet required after installation
- **Consistent versions**: All users have same PostgreSQL version
- **Simpler deployment**: No runtime downloads or installations

### Testing Strategy:
- **Development**: Uses MockPostgresManager when PostgreSQL not installed
- **CI/CD**: Can use Docker containers with PostgreSQL
- **Local testing**: Can install PostgreSQL locally or use mock

## 2. Project Selection Screen & Navigation

### Startup Flow Implementation:
1. **App Launch** → **Project Selection Screen**
   - Show recent projects
   - "Open Project" button
   - "Create New Project" button
   - Last opened project indicator

2. **Project Selection Screen Components**:
   ```tsx
   <ProjectSelectionScreen>
     <RecentProjectsList />
     <QuickActions>
       <OpenProjectButton />
       <CreateProjectButton />
     </QuickActions>
     <ProjectTemplates /> // Future: templates for different project types
   </ProjectSelectionScreen>
   ```

3. **Menu Bar Integration**:
   - File → Open Project...
   - File → New Project...
   - File → Recent Projects →
   - File → Close Project (returns to selection screen)

4. **State Management**:
   - No project loaded = Project Selection Screen
   - Project loaded = Main app view
   - Can always return to selection via menu

## 3. Markdown/UI Toggle Implementation

### Design Concept:
Every spec view will have a toggle between:
- **UI View**: Rich, interactive interface
- **Markdown View**: Raw markdown editor with syntax highlighting

### Implementation Plan:

```tsx
interface SpecViewProps {
  spec: Spec;
  viewMode: 'ui' | 'markdown';
}

<SpecView>
  <ViewToggle>
    <ToggleButton active={viewMode === 'ui'} onClick={() => setViewMode('ui')}>
      UI View
    </ToggleButton>
    <ToggleButton active={viewMode === 'markdown'} onClick={() => setViewMode('markdown')}>
      Markdown
    </ToggleButton>
  </ViewToggle>
  
  {viewMode === 'ui' ? (
    <RichUIView spec={spec} />
  ) : (
    <MarkdownEditor 
      value={spec.content} 
      onChange={handleMarkdownChange}
      onSave={syncToDatabase}
    />
  )}
</SpecView>
```

### Benefits for AI Integration:
- AI can work directly with markdown files
- Version control friendly
- Easy to export/import
- Human-readable format
- Templates can be markdown-based

### Sync Strategy:
- **UI → Markdown**: Serialize UI state to markdown
- **Markdown → UI**: Parse markdown to UI components
- **Real-time sync**: Debounced saves (500ms)
- **Conflict resolution**: Last write wins with history

## 4. Graph Search Implementation

You're absolutely right - graph search is crucial for:
- **Efficient context retrieval**
- **Relationship traversal**  
- **Preventing AI hallucinations**
- **Smart recommendations**

### Graph Structure:
```sql
-- Already in our schema:
CREATE TABLE spec_relationships (
  from_spec_id TEXT,
  to_spec_id TEXT,
  relationship_type TEXT -- 'references', 'implements', 'depends_on', etc.
);

-- Add graph search capabilities:
CREATE OR REPLACE FUNCTION find_related_specs(
  start_spec_id TEXT,
  max_depth INT DEFAULT 3
) RETURNS TABLE(spec_id TEXT, depth INT, path TEXT[]) AS $$
BEGIN
  -- Recursive CTE for graph traversal
  RETURN QUERY
  WITH RECURSIVE spec_graph AS (
    -- Base case
    SELECT 
      to_spec_id as spec_id,
      1 as depth,
      ARRAY[start_spec_id, to_spec_id] as path
    FROM spec_relationships
    WHERE from_spec_id = start_spec_id
    
    UNION ALL
    
    -- Recursive case
    SELECT 
      sr.to_spec_id,
      sg.depth + 1,
      sg.path || sr.to_spec_id
    FROM spec_relationships sr
    JOIN spec_graph sg ON sr.from_spec_id = sg.spec_id
    WHERE sg.depth < max_depth
      AND NOT sr.to_spec_id = ANY(sg.path) -- Prevent cycles
  )
  SELECT DISTINCT ON (spec_id) spec_id, depth, path
  FROM spec_graph
  ORDER BY spec_id, depth;
END;
$$ LANGUAGE plpgsql;
```

### Graph Search Features:
1. **Relationship Types**:
   - `implements`: Story implements Feature
   - `references`: PRD references Northstar
   - `depends_on`: Feature depends on another Feature
   - `related_to`: General relationship

2. **Search Capabilities**:
   - Find all related specs within N degrees
   - Find shortest path between specs
   - Find specs with similar embeddings
   - Combine graph + vector search

3. **AI Context Building**:
   ```typescript
   async function buildAIContext(specId: string) {
     // Get directly related specs
     const graphRelated = await findRelatedSpecs(specId, maxDepth: 2);
     
     // Get semantically similar specs
     const vectorSimilar = await findSimilarByEmbedding(specId, limit: 5);
     
     // Combine and rank
     const context = mergeAndRank(graphRelated, vectorSimilar);
     
     return context;
   }
   ```

## 5. Testing Strategy

### A. Automated Testing

#### Unit Tests:
```typescript
// packages/main/src/services/__tests__/project-manager.test.ts
describe('ProjectManager', () => {
  it('should initialize new project with correct structure', async () => {
    const projectPath = '/tmp/test-project';
    const manager = new ProjectManager();
    
    await manager.initializeProject(projectPath, 'Test Project');
    
    expect(await fs.exists(path.join(projectPath, '.superspec'))).toBe(true);
    expect(await fs.exists(path.join(projectPath, 'specs'))).toBe(true);
  });
});
```

#### Integration Tests:
```typescript
// tests/integration/project-lifecycle.test.ts
describe('Project Lifecycle', () => {
  it('should create, open, and close project', async () => {
    // Create project
    // Start PostgreSQL
    // Verify database connection
    // Create specs
    // Close project
    // Reopen and verify data persistence
  });
});
```

#### E2E Tests with Playwright:
```typescript
// tests/e2e/project-flow.spec.ts
test('complete project workflow', async ({ page }) => {
  // Start app
  await page.goto('app://');
  
  // Click create project
  await page.click('button:has-text("Create New Project")');
  
  // Fill project details
  await page.fill('input[name="projectName"]', 'Test Project');
  
  // Initialize
  await page.click('button:has-text("Initialize")');
  
  // Verify project created
  await expect(page).toHaveURL(/project/);
});
```

### B. User Acceptance Testing (UAT) Scripts

#### Script 1: First-Time User Flow
```markdown
# UAT Script: First-Time User

## Scenario: New user creates their first project

1. **Launch Application**
   - [ ] App opens to project selection screen
   - [ ] UI is intuitive and welcoming

2. **Create New Project**
   - [ ] Click "Create New Project"
   - [ ] Enter project name: "My Product Spec"
   - [ ] Select folder location
   - [ ] Click "Initialize"
   - [ ] Progress indicator shows during setup
   - [ ] Success message appears

3. **Create First Spec**
   - [ ] Click "Create Northstar"
   - [ ] Fill in vision statement
   - [ ] Toggle to markdown view
   - [ ] Make edits in markdown
   - [ ] Toggle back to UI view
   - [ ] Changes are preserved

4. **Expected Results**:
   - No errors during setup
   - Smooth transitions
   - Data persists between views
   - User understands the workflow
```

#### Script 2: Power User Flow
```markdown
# UAT Script: Power User

## Scenario: Managing multiple projects with relationships

1. **Switch Between Projects**
   - [ ] Use Cmd+P to open project switcher
   - [ ] Switch between 3 projects quickly
   - [ ] Each project loads its correct data

2. **Complex Spec Creation**
   - [ ] Create Northstar → PRD → Features → Stories
   - [ ] Link relationships between specs
   - [ ] Use graph search to find related specs
   - [ ] Export project structure as markdown

3. **AI Integration** (when implemented)
   - [ ] Ask AI to generate story from PRD
   - [ ] AI uses context from related specs
   - [ ] Generated content is relevant
   - [ ] No hallucinations about non-existent specs
```

### C. Performance Testing
```typescript
// tests/performance/large-project.test.ts
test('handles large projects efficiently', async () => {
  // Create project with 1000+ specs
  // Measure search performance
  // Measure UI responsiveness
  // Check memory usage
  
  expect(searchTime).toBeLessThan(100); // ms
  expect(memoryUsage).toBeLessThan(500); // MB
});
```

## Implementation Priority

1. **Week 1-2**: Project Selection Screen & Navigation
   - Critical for usability
   - Foundation for all other features

2. **Week 2-3**: Markdown/UI Toggle
   - Enables AI integration
   - Improves developer workflow

3. **Week 3-4**: Graph Search
   - Essential for context building
   - Prevents AI hallucinations

4. **Week 4-5**: Testing Suite
   - Automated tests
   - UAT scripts
   - Performance benchmarks

5. **Week 5-6**: PostgreSQL Binary Bundling
   - Final packaging step
   - Platform-specific builds

## Success Metrics

1. **User Experience**:
   - Project creation < 5 seconds
   - Project switching < 1 second
   - Search results < 100ms

2. **Reliability**:
   - 99% test coverage
   - 0 data loss incidents
   - Graceful error handling

3. **AI Integration**:
   - Context retrieval < 200ms
   - Relevant context in 95% of cases
   - No hallucinations about project content