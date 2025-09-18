import { z } from 'zod';

// ===== BASE SCHEMAS =====

export const SpecTypes = ['northstar', 'prd', 'theme', 'feature', 'story'] as const;
export type SpecType = typeof SpecTypes[number];

export const SpecStatuses = ['draft', 'in_progress', 'approved', 'archived'] as const;
export type SpecStatus = typeof SpecStatuses[number];

export const RelationshipTypes = ['blocks', 'relates', 'depends'] as const;
export type RelationshipType = typeof RelationshipTypes[number];

// ===== ACCEPTANCE CRITERIA =====
export const AcceptanceCriteriaSchema = z.object({
  id: z.string(),
  text: z.string(),
  must: z.boolean().default(true),
});
export type AcceptanceCriteria = z.infer<typeof AcceptanceCriteriaSchema>;

// ===== BASE SPEC SCHEMA =====
export const BaseSpecSchema = z.object({
  id: z.string().optional(), // DB ID
  specId: z.string().regex(/^[A-Z]+-\d+$/), // e.g., SP-1001, PRD-2001
  type: z.enum(SpecTypes),
  status: z.enum(SpecStatuses).default('draft'),
  title: z.string().min(3),
  owner: z.string(),
  labels: z.array(z.string()).default([]),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

// ===== NORTH STAR SPEC =====
export const NorthStarDataSchema = z.object({
  summary: z.string(),
  purposeContext: z.object({
    whyExists: z.string(),
    missionVision: z.string(),
  }).optional(),
  success: z.object({
    definition: z.string(),
    targetValue: z.number().optional(),
    timeHorizon: z.string().optional(),
  }).optional(),
  inputMetrics: z.array(z.object({
    metric: z.string(),
    definition: z.string(),
    importance: z.string(),
  })).optional(),
  strategicPrinciples: z.string().optional(),
  teamImplications: z.object({
    product: z.string().optional(),
    marketing: z.string().optional(),
    sales: z.string().optional(),
    operations: z.string().optional(),
  }).optional(),
  measurement: z.object({
    owner: z.string().optional(),
    cadence: z.string().optional(),
    tools: z.string().optional(),
  }).optional(),
});

export const NorthStarSpecSchema = BaseSpecSchema.extend({
  type: z.literal('northstar'),
  data: NorthStarDataSchema,
});

// ===== PRD SPEC =====
export const PRDDataSchema = z.object({
  summary: z.string(),
  goals: z.string().optional(),
  userPersonas: z.array(z.object({
    name: z.string(),
    description: z.string(),
    needs: z.array(z.string()),
  })).optional(),
  requirements: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    priority: z.enum(['must', 'should', 'could']),
  })).optional(),
  successMetrics: z.array(z.object({
    metric: z.string(),
    target: z.string(),
    measurement: z.string(),
  })).optional(),
  constraints: z.array(z.string()).optional(),
  timeline: z.object({
    phases: z.array(z.object({
      name: z.string(),
      duration: z.string(),
      deliverables: z.array(z.string()),
    })),
  }).optional(),
});

export const PRDSpecSchema = BaseSpecSchema.extend({
  type: z.literal('prd'),
  data: PRDDataSchema,
});

// ===== THEME SPEC =====
export const ThemeDataSchema = z.object({
  summary: z.string(),
  rationale: z.string().optional(),
  objectives: z.array(z.string()).optional(),
  keyResults: z.array(z.object({
    result: z.string(),
    measurement: z.string(),
  })).optional(),
  scope: z.object({
    included: z.array(z.string()).optional(),
    excluded: z.array(z.string()).optional(),
  }).optional(),
});

export const ThemeSpecSchema = BaseSpecSchema.extend({
  type: z.literal('theme'),
  data: ThemeDataSchema,
});

// ===== FEATURE SPEC =====
export const FeatureDataSchema = z.object({
  summary: z.string(),
  rationale: z.string().optional(),
  acceptanceCriteria: z.array(AcceptanceCriteriaSchema),
  technicalNotes: z.string().optional(),
  dependencies: z.array(z.string()).optional(),
  estimates: z.object({
    engineeringHours: z.number().optional(),
    designHours: z.number().optional(),
    complexity: z.enum(['low', 'medium', 'high']).optional(),
  }).optional(),
});

export const FeatureSpecSchema = BaseSpecSchema.extend({
  type: z.literal('feature'),
  data: FeatureDataSchema,
});

// ===== USER STORY SPEC =====
export const StoryDataSchema = z.object({
  userStory: z.string(), // As a [user], I want [goal], so that [benefit]
  acceptanceCriteria: z.array(AcceptanceCriteriaSchema),
  technicalNotes: z.string().optional(),
  estimates: z.object({
    storyPoints: z.number().optional(),
    engineeringHours: z.number().optional(),
  }).optional(),
});

export const StorySpecSchema = BaseSpecSchema.extend({
  type: z.literal('story'),
  data: StoryDataSchema,
});

// ===== UNION TYPE FOR ALL SPECS =====
export const SpecSchema = z.discriminatedUnion('type', [
  NorthStarSpecSchema,
  PRDSpecSchema,
  ThemeSpecSchema,
  FeatureSpecSchema,
  StorySpecSchema,
]);

export type Spec = z.infer<typeof SpecSchema>;
export type NorthStarSpec = z.infer<typeof NorthStarSpecSchema>;
export type PRDSpec = z.infer<typeof PRDSpecSchema>;
export type ThemeSpec = z.infer<typeof ThemeSpecSchema>;
export type FeatureSpec = z.infer<typeof FeatureSpecSchema>;
export type StorySpec = z.infer<typeof StorySpecSchema>;

// ===== MARKDOWN SYNC TYPES =====
export interface MarkdownSyncMetadata {
  schemaVersion: number;
  specId: string;
  type: SpecType;
  status: SpecStatus;
  owner: string;
  labels: string[];
  lastSync: string;
  jsonHash: string;
}

export interface FieldAnchor {
  fieldId: string;
  content: string;
  start: number;
  end: number;
}

export interface ListItemAnchor {
  itemId: string;
  content: string;
  fieldId: string;
}

// ===== CONFLICT RESOLUTION =====
export interface FieldConflict {
  fieldPath: string;
  dbValue: any;
  mdValue: any;
  baseValue?: any;
  resolution?: 'db' | 'md' | 'manual';
  manualValue?: any;
}

export interface SyncConflict {
  specId: string;
  conflicts: FieldConflict[];
  detectedAt: string;
}

// ===== AI CONTEXT TYPES =====
export interface SpecContext {
  spec: Spec;
  parentSpecs: Spec[];
  childSpecs: Spec[];
  relatedSpecs: Array<{
    spec: Spec;
    relationship: RelationshipType;
  }>;
  similarSpecs: Array<{
    spec: Spec;
    similarity: number;
  }>;
  projectContext?: {
    readme?: string;
    architecture?: string;
    conventions?: string;
  };
}

export interface AgentPrompt {
  systemPrompt: string;
  task: string;
  context: SpecContext;
  constraints: string[];
  outputFormat?: string;
}