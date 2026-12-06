alter table public.ai_exchange_preferences
 add column github_repository text check(github_repository is null or (github_repository ~ '^[a-z0-9][a-z0-9-]{0,38}/[a-z0-9_.-]{1,100}$' and split_part(github_repository,'/',2) not in ('.','..') and github_repository <> 'guyoshi/lexorune')),
 add column memory_questions_enabled boolean not null default true,
 add column interest_question_state text not null default 'unasked' check(interest_question_state in ('unasked','answered','skipped','complete')),
 add column interest_prompt_run_id uuid;
comment on column public.ai_exchange_preferences.github_repository is 'Unverified repository reference only; not an installation, credential, or permission to write.';
comment on column public.ai_exchange_preferences.interest_prompt_run_id is 'Last answered or declined optional question context; not progression evidence.';
