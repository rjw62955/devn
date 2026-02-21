-- ============================================================
-- Add narrative_answers and structured_schema columns.
-- Update status constraint to include new statuses.
-- ============================================================

alter table project_sessions
  add column if not exists narrative_answers  jsonb,
  add column if not exists structured_schema  jsonb;

-- Drop and recreate the status check constraint with new values.
alter table project_sessions
  drop constraint if exists project_sessions_status_check;

alter table project_sessions
  add constraint project_sessions_status_check
  check (status in (
    'draft',
    'answers_complete',
    'translating',
    'translation_complete',
    'generating',
    'complete',
    'error'
  ));
