import { StructuredSchema } from '@/lib/types'
import { ALL_DOC_KEYS } from '@/lib/documents'

// ============================================================
// Document templates
// All four artifacts are generated strictly from StructuredSchema.
//
// DB column → UI label mapping:
//   implementation_prompt        → Initiation Prompt
//   build_spec                   → PRD
//   technical_design_summary     → Technical Spec
//   architecture_discovery_sheet → Task List
// ============================================================

export const INITIATION_PROMPT_TEMPLATE = `You are acting as a senior software engineer.
Your task is to implement the project described below strictly according to the provided documents.

**Project:** {APP_SUMMARY}
**Primary user:** {TARGET_USER}

You will receive three supporting documents:
- PRD (Product Requirements Document)
- Technical Spec
- Task List

These documents define the full scope and architecture. Do not deviate from them.

---

## Constraints

- Follow the Technical Spec as the architectural authority.
- Do not introduce features not listed in the PRD.
- Do not modify the data model unless you clearly explain why it is necessary.
- Do not move business logic into the UI layer.
- Do not introduce new dependencies unless justified.
- Keep changes scoped to one task at a time.

---

## Before Writing Any Code

1. Summarize your understanding of the system.
2. List any ambiguities or assumptions you are making.
3. Identify any risks or structural concerns.
4. Confirm the task you are implementing.
5. Wait for approval before generating code.

---

## After Implementing Each Task

- Provide a summary of changes made.
- State whether any data structures were modified.
- Define a tracer bullet test (end-to-end core flow) for manual verification.

---

Do not begin implementation until approval is given.`

export const PRD_TEMPLATE = `# Product Requirements Document

## Overview
{APP_SUMMARY}

**Primary user:** {TARGET_USER}

---

## Core Actions

{ACTIONS}

---

## User Flow

{USER_FLOW}

---

## Business Rules

{BUSINESS_RULES}

---

## Out of Scope (v1)

{OUT_OF_SCOPE}`

export const TECHNICAL_SPEC_TEMPLATE = `# Technical Spec

## Core Data Objects

{CORE_OBJECTS}

## Data Persistence

{DATA_PERSISTENCE}

## Platforms

{PLATFORMS}

## Authentication

{AUTHENTICATION}

## Real-Time Requirements

{REAL_TIME}

## Automations

{AUTOMATIONS}

## External Dependencies

{EXTERNAL_DEPENDENCIES}

## Scalability

{SCALABILITY}`

export const TASK_LIST_TEMPLATE = `# Build Task List

Ordered by dependency. Complete tasks in sequence. Do not skip ahead.

{TASKS}`

// ============================================================
// Prompt builder — produces a single Claude prompt
// that returns selected artifacts as structured JSON
// ============================================================

export function buildGenerationPrompt(schema: StructuredSchema, selectedDocs: string[]): string {
  const coreObjectsSummary = schema.core_objects.map(obj => {
    const fields = schema.core_fields[obj]
    if (fields && fields.length > 0) {
      return `**${obj}**: ${fields.join(', ')}`
    }
    return `**${obj}**`
  }).join('\n')

  const secondaryObjectsSummary = schema.secondary_objects.length > 0
    ? schema.secondary_objects.join(', ')
    : 'None'

  const jsonShape = ALL_DOC_KEYS
    .filter(k => selectedDocs.includes(k))
    .map(k => `  "${k}": "..."`)
    .join(',\n')

  const artifactCount = selectedDocs.length
  const artifactNoun = artifactCount === 1 ? 'artifact' : 'artifacts'

  let artifactInstructions = ''
  let n = 1
  if (selectedDocs.includes('implementation_prompt')) {
    artifactInstructions += `\n### ${n++}. implementation_prompt
Generate the Initiation Prompt for the coding AI.
Use this template (fill in {placeholders}):

${INITIATION_PROMPT_TEMPLATE}
`
  }
  if (selectedDocs.includes('build_spec')) {
    artifactInstructions += `\n### ${n++}. build_spec
Generate the PRD (Product Requirements Document).
Use this template (fill in {placeholders}):

${PRD_TEMPLATE}

For {OUT_OF_SCOPE}: infer any obvious exclusions from the scope of what was described (e.g. "No team collaboration", "No mobile app"). If none are implied, write "Nothing explicitly excluded — confirm scope with user before expanding."
`
  }
  if (selectedDocs.includes('technical_design_summary')) {
    artifactInstructions += `\n### ${n++}. technical_design_summary
Generate the Technical Spec.
Use this template (fill in {placeholders}):

${TECHNICAL_SPEC_TEMPLATE}

For {CORE_OBJECTS}: list each object with its fields as bullet points.
For {AUTHENTICATION}: "Required" or "Not required" with brief note.
For {REAL_TIME}: "Required" or "Not required" with brief note.
For {SCALABILITY}: a concise note based on the scalability_stage value.
`
  }
  if (selectedDocs.includes('architecture_discovery_sheet')) {
    artifactInstructions += `\n### ${n++}. architecture_discovery_sheet
Generate the Task List.
Use this template:

${TASK_LIST_TEMPLATE}

For {TASKS}: Generate an ordered, numbered list of build tasks following these rules:
- MVP-first ordering
- Backend/infrastructure setup before frontend
- Authentication before any protected routes
- Core data model implementation before UI
- Automations after base features are working
- Each task must be specific enough to execute (no vague tasks like "build the app")
- Group related tasks under phase headers (## Phase 1: Setup, ## Phase 2: Core, etc.)
`
  }

  return `You are a technical documentation specialist. Using the structured schema below, generate ${artifactCount} professional build ${artifactNoun}.

Return your response as valid JSON only, with no markdown fences, no explanation, and no text outside the JSON object. The JSON must match this exact shape:
{
${jsonShape}
}

Each value is a complete markdown document (string). Use \\n for newlines inside strings.

---

## STRUCTURED SCHEMA

**App summary:** ${schema.app_summary}
**Target user:** ${schema.target_user}

**Core objects and fields:**
${coreObjectsSummary}

**Secondary objects:** ${secondaryObjectsSummary}

**Actions:** ${schema.actions.join(', ')}

**User flow:**
${schema.user_flow.map((s, i) => `${i + 1}. ${s}`).join('\n')}

**Business rules:**
${schema.business_rules.map(r => `- ${r}`).join('\n') || '- None specified'}

**Automations:**
${schema.automations.map(a => `- ${a}`).join('\n') || '- None'}

**External dependencies:** ${schema.external_dependencies.join(', ') || 'None'}

**Data persistence:** ${schema.data_persistence.join(', ')}

**Platforms:** ${schema.platforms.join(', ') || 'Not specified'}

**Authentication required:** ${schema.authentication_required ? 'Yes' : 'No'}

**Real-time required:** ${schema.real_time_required ? 'Yes' : 'No'}

**Scalability stage:** ${schema.scalability_stage}

---

## ARTIFACT INSTRUCTIONS
${artifactInstructions}
Generate all ${artifactCount} ${artifactNoun} now.`
}
