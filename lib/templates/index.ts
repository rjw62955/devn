import { QuestionnaireAnswers } from '@/lib/types'

// ============================================================
// Template structures
// These are the enforcement layer. The LLM must conform to them.
// ============================================================

export const BUILD_SPEC_TEMPLATE = `# 5-Minute AI Build Spec

## 1. What Is This?
{ONE_SENTENCE_DEFINITION}

## 2. Core Object(s)

**Primary Object:** {MAIN_OBJECT}

Fields:
{OBJECT_FIELDS}

{SECONDARY_OBJECTS}

## 3. Required Actions
{REQUIRED_ACTIONS}

## 4. Main Flow (Happy Path)
{MAIN_FLOW_STEPS}

## 5. Critical Rules
{CRITICAL_RULES}

## 6. Explicitly Out of Scope
{OUT_OF_SCOPE}`

export const ARCHITECTURE_DISCOVERY_SHEET_TEMPLATE = `# Architecture Discovery Sheet

## 1. Where Does It Run?
{PLATFORM_DESCRIPTION}

## 2. Backend Requirements
{BACKEND_REQUIREMENTS}

## 3. Data Categories
{DATA_CATEGORIES}

## 4. Background Processes
{BACKGROUND_PROCESSES}

## 5. External Integrations
{EXTERNAL_INTEGRATIONS}

## 6. Business Logic Placement
{BUSINESS_LOGIC_PLACEMENT}`

export const TECHNICAL_DESIGN_SUMMARY_TEMPLATE = `# Technical Design Summary

- **Frontend:** {FRONTEND}
- **Backend:** {BACKEND}
- **Database:** {DATABASE}
- **File Storage:** {FILE_STORAGE}
- **Business Logic:** {BUSINESS_LOGIC}
- **Background Jobs:** {BACKGROUND_JOBS}
- **External APIs:** {EXTERNAL_APIS}
- **Authentication:** {AUTHENTICATION}
- **Real-time:** {REAL_TIME}
- **Scalability:** {SCALABILITY}`

export const IMPLEMENTATION_PROMPT_TEMPLATE = `You are acting as a senior software engineer.
Your task is to implement the project described below strictly according to the provided documents.

**Project Name:** {PROJECT_NAME}
**Primary Objective:** {PRIMARY_OBJECTIVE}

You will receive the following artifacts:
- Build Spec
- Architecture Discovery Sheet
- Technical Design Summary

These documents define the scope and architecture of the system.

---

## Constraints

- Follow the Technical Design Summary as the architectural authority.
- Do not introduce features that are not explicitly listed.
- Do not modify the data model unless you clearly explain why it is necessary.
- Do not move business logic into the UI layer.
- Do not introduce new dependencies unless justified.
- Keep changes scoped to one feature at a time.
- Small change → small diff.

---

## Before Writing Any Code

1. Summarize your understanding of the system.
2. List any ambiguities or assumptions you are making.
3. Identify any risks or structural concerns.
4. Propose a clear, step-by-step implementation plan.
5. Wait for approval before generating code.

---

## After Implementing Each Feature

- Provide a summary of changes made.
- State whether any data structures were modified.
- Define a tracer bullet test (end-to-end core flow) for manual verification.

---

Do not begin implementation until approval is given.

---

## Your Build Artifacts

### Build Spec
{BUILD_SPEC}

---

### Architecture Discovery Sheet
{ARCHITECTURE_DISCOVERY_SHEET}

---

### Technical Design Summary
{TECHNICAL_DESIGN_SUMMARY}`

// ============================================================
// Prompt builder — produces a single Claude prompt
// that returns all four artifacts as structured JSON
// ============================================================

export function buildGenerationPrompt(answers: QuestionnaireAnswers): string {
  const { part1, part2, part3 } = answers

  return `You are a technical documentation specialist. Using the structured answers below, generate four professional build artifacts.

Return your response as valid JSON only, with no markdown fences, no explanation, and no text outside the JSON object. The JSON must match this exact shape:
{
  "build_spec": "...",
  "architecture_discovery_sheet": "...",
  "technical_design_summary": "...",
  "implementation_prompt": "..."
}

Each value is a complete markdown document (string). Use \\n for newlines inside strings.

---

## USER'S QUESTIONNAIRE ANSWERS

### PART 1 — Build Spec

**A. One-Sentence Definition**
- What is this app? ${part1.a.what}
- Who is it for? ${part1.a.who}
- Core outcome: ${part1.a.outcome}

**B. Core Object**
- Main object: ${part1.b.mainObject}
- Required fields: ${part1.b.requiredFields.join(', ')}
- Secondary objects: ${part1.b.secondaryObjects || 'None'}

**C. Required Actions**
${part1.c.actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

**D. Main Flow (Happy Path)**
${part1.d.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

**E. Critical Rules**
${part1.e.rules.map(r => `- ${r}`).join('\n')}

**F. Explicitly Out of Scope**
${part1.f.exclusions.map(e => `- ${e}`).join('\n')}

### PART 2 — Architecture Discovery

**A. Where Does It Run?**
- Platforms: ${part2.a.platforms.join(', ')}
- Offline support: ${part2.a.offlineSupport ? 'Yes' : 'No'}

**B. Backend Requirements**
- Data persists across devices: ${part2.b.persistAcrossDevices ? 'Yes' : 'No'}
- Authentication required: ${part2.b.authRequired ? 'Yes' : 'No'}
- External APIs: ${part2.b.externalAPIs ? 'Yes' : 'No'}
- File uploads: ${part2.b.fileUploads ? 'Yes' : 'No'}
- Notifications: ${part2.b.notifications ? 'Yes' : 'No'}

**C. Data Categories**
- Structured data: ${part2.c.structuredData}
- Files: ${part2.c.files}
- Temporary data: ${part2.c.temporaryData}

**D. Background Processes**
${part2.d.backgroundProcesses}

**E. External Integrations**
${part2.e.externalIntegrations}

**F. Business Logic Placement**
${part2.f.businessLogicPlacement}

### PART 3 — Technical Decision Anchors

- Backend preference: ${part3.backendPreference}
- Hosting constraints: ${part3.hostingConstraints}
- Real-time updates needed: ${part3.realTimeUpdates ? 'Yes' : 'No'}
- Scalability concern: ${part3.scalabilityConcern}

---

## ARTIFACT TEMPLATES

Generate each artifact to strictly follow its template structure.

### Build Spec Template
${BUILD_SPEC_TEMPLATE}

### Architecture Discovery Sheet Template
${ARCHITECTURE_DISCOVERY_SHEET_TEMPLATE}

### Technical Design Summary Template
${TECHNICAL_DESIGN_SUMMARY_TEMPLATE}

### Implementation Prompt Template
${IMPLEMENTATION_PROMPT_TEMPLATE}

For the implementation_prompt artifact:
- Fill {PROJECT_NAME} with the app's name derived from the answers.
- Fill {PRIMARY_OBJECTIVE} with the one-sentence definition.
- Fill {BUILD_SPEC}, {ARCHITECTURE_DISCOVERY_SHEET}, {TECHNICAL_DESIGN_SUMMARY} with the full text of those artifacts you just generated.
- Keep all constraint and workflow text verbatim — do not paraphrase or shorten it.

Generate all four artifacts now.`
}

// ============================================================
// Seed data for the templates table
// ============================================================

export const TEMPLATE_SEEDS = [
  {
    name: 'Build Spec',
    template_type: 'build_spec',
    content_structure: BUILD_SPEC_TEMPLATE,
  },
  {
    name: 'Architecture Discovery Sheet',
    template_type: 'architecture_discovery_sheet',
    content_structure: ARCHITECTURE_DISCOVERY_SHEET_TEMPLATE,
  },
  {
    name: 'Technical Design Summary',
    template_type: 'technical_design_summary',
    content_structure: TECHNICAL_DESIGN_SUMMARY_TEMPLATE,
  },
  {
    name: 'Implementation Prompt',
    template_type: 'implementation_prompt',
    content_structure: IMPLEMENTATION_PROMPT_TEMPLATE,
  },
]
