// ============================================================
// Document registry — single source of truth for all available
// build documents. Add new entries here to make them available
// throughout the app (landing page toggles, generation, etc.)
// ============================================================

export interface DocumentDef {
  key: string    // matches the DB column name
  label: string  // UI display name
  sub: string    // short description shown on landing page
}

export const DOCUMENTS: DocumentDef[] = [
  {
    key: 'implementation_prompt',
    label: 'Initiation Prompt',
    sub: 'The one-shot prompt for your coding AI',
  },
  {
    key: 'build_spec',
    label: 'PRD',
    sub: 'Product requirements and user flow',
  },
  {
    key: 'technical_design_summary',
    label: 'Technical Spec',
    sub: 'Data model, auth, integrations',
  },
  {
    key: 'architecture_discovery_sheet',
    label: 'Task List',
    sub: 'Ordered, dependency-aware build tasks',
  },
]

export const ALL_DOC_KEYS = DOCUMENTS.map(d => d.key)
