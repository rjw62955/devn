alter table project_sessions
  add column if not exists selected_documents jsonb
  default '["implementation_prompt","build_spec","technical_design_summary","architecture_discovery_sheet"]';
