// ============================================================
// Questionnaire Answer Shape
// ============================================================

export interface Part1Answers {
  a: {
    what: string        // "This is a ___"
    who: string         // "that lets ___"
    outcome: string     // "do ___"
  }
  b: {
    mainObject: string
    requiredFields: string[]
    secondaryObjects: string
  }
  c: {
    actions: string[]   // max 5
  }
  d: {
    steps: string[]     // happy path steps
  }
  e: {
    rules: string[]     // critical rules only
  }
  f: {
    exclusions: string[] // explicitly out of scope
  }
}

export interface Part2Answers {
  a: {
    platforms: string[]
    offlineSupport: boolean
  }
  b: {
    persistAcrossDevices: boolean
    authRequired: boolean
    externalAPIs: boolean
    fileUploads: boolean
    notifications: boolean
  }
  c: {
    structuredData: string
    files: string
    temporaryData: string
  }
  d: {
    backgroundProcesses: string
  }
  e: {
    externalIntegrations: string
  }
  f: {
    businessLogicPlacement: string
  }
}

export interface Part3Answers {
  backendPreference: string
  hostingConstraints: string
  realTimeUpdates: boolean
  scalabilityConcern: string
}

export interface QuestionnaireAnswers {
  part1: Part1Answers
  part2: Part2Answers
  part3: Part3Answers
}

// ============================================================
// Session status
// ============================================================

export type SessionStatus =
  | 'draft'
  | 'answers_complete'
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
  questionnaire_answers: QuestionnaireAnswers | null
  status: SessionStatus
  build_spec: string | null
  architecture_discovery_sheet: string | null
  technical_design_summary: string | null
  implementation_prompt: string | null
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  name: string
  template_type:
    | 'build_spec'
    | 'architecture_discovery_sheet'
    | 'technical_design_summary'
    | 'implementation_prompt'
  content_structure: string
  created_at: string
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
