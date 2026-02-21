// ============================================================
// Narrative input — what the user answers (plain English)
// ============================================================

export interface NarrativeAnswers {
  problem: string       // What problem does this app solve?
  users: string         // Who is it for?
  flow: string          // Walk me through what happens start to finish
  data: string          // What information does the app need to remember?
  multi_user: string    // Does more than one type of person interact?
  automations: string   // Does anything happen automatically?
  rules: string         // Rules, constraints, limitations
}

// ============================================================
// Structured schema — AI-translated from narrative answers.
// This is the single source of truth for document generation.
// ============================================================

export interface StructuredSchema {
  app_summary: string
  target_user: string
  core_objects: string[]
  core_fields: Record<string, string[]>
  secondary_objects: string[]
  actions: string[]
  user_flow: string[]
  business_rules: string[]
  automations: string[]
  external_dependencies: string[]
  data_persistence: string[]
  platforms: string[]
  authentication_required: boolean
  real_time_required: boolean
  scalability_stage: string
}

// ============================================================
// Session status
// ============================================================

export type SessionStatus =
  | 'draft'
  | 'answers_complete'
  | 'translating'
  | 'translation_complete'
  | 'generating'
  | 'complete'
  | 'error'

// ============================================================
// Database row types
// ============================================================

export interface ProjectSession {
  id: string
  title: string
  project_description: string
  narrative_answers: NarrativeAnswers | null
  structured_schema: StructuredSchema | null
  status: SessionStatus
  // Artifact columns — mapped to new document names in the UI:
  // build_spec             → PRD
  // architecture_discovery_sheet → Task List
  // technical_design_summary     → Technical Spec
  // implementation_prompt        → Initiation Prompt
  build_spec: string | null
  architecture_discovery_sheet: string | null
  technical_design_summary: string | null
  implementation_prompt: string | null
  selected_documents: string[] | null
  generation_error: string | null
  created_at: string
  updated_at: string
}

// ============================================================
// API response types
// ============================================================

export interface GeneratedArtifacts {
  build_spec: string
  architecture_discovery_sheet: string
  technical_design_summary: string
  implementation_prompt: string
}
