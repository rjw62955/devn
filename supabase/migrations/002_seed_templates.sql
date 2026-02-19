-- Seeds the four artifact templates.
-- Run after 001_initial.sql.
-- Templates are the enforcement layer — LLM output must conform to these structures.

insert into templates (name, template_type, content_structure) values

('Build Spec', 'build_spec',
'# 5-Minute AI Build Spec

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
{OUT_OF_SCOPE}'),

('Architecture Discovery Sheet', 'architecture_discovery_sheet',
'# Architecture Discovery Sheet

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
{BUSINESS_LOGIC_PLACEMENT}'),

('Technical Design Summary', 'technical_design_summary',
'# Technical Design Summary

- **Frontend:** {FRONTEND}
- **Backend:** {BACKEND}
- **Database:** {DATABASE}
- **File Storage:** {FILE_STORAGE}
- **Business Logic:** {BUSINESS_LOGIC}
- **Background Jobs:** {BACKGROUND_JOBS}
- **External APIs:** {EXTERNAL_APIS}
- **Authentication:** {AUTHENTICATION}
- **Real-time:** {REAL_TIME}
- **Scalability:** {SCALABILITY}'),

('Implementation Prompt', 'implementation_prompt',
'You are acting as a senior software engineer.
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

Do not begin implementation until approval is given.');
