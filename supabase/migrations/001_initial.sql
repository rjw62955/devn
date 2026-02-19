-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- project_sessions
-- ============================================================
create table if not exists project_sessions (
  id                          uuid primary key default gen_random_uuid(),
  title                       text not null,
  project_description         text not null,
  questionnaire_answers       jsonb,
  status                      text not null default 'draft'
                                check (status in ('draft', 'answers_complete', 'generating', 'complete', 'error')),

  -- Generated artifacts (null until generated)
  build_spec                  text,
  architecture_discovery_sheet text,
  technical_design_summary    text,
  implementation_prompt       text,

  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger project_sessions_updated_at
  before update on project_sessions
  for each row execute procedure update_updated_at();

-- ============================================================
-- templates
-- ============================================================
create table if not exists templates (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  template_type    text not null
                     check (template_type in (
                       'build_spec',
                       'architecture_discovery_sheet',
                       'technical_design_summary',
                       'implementation_prompt'
                     )),
  content_structure text not null,
  created_at       timestamptz not null default now()
);

-- Unique constraint: one template per type
create unique index templates_type_unique on templates (template_type);
