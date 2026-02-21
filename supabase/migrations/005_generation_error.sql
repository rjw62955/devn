alter table project_sessions
  add column if not exists generation_error text;
