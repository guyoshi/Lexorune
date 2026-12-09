-- Additive, no user rows rewritten with invented facts. Existing ownership RLS is preserved.
alter table public.ai_exchange_preferences
 add column personal_memory jsonb not null default '{}'::jsonb,
 add constraint ai_exchange_personal_memory_shape check(
 jsonb_typeof(personal_memory)='object'
 and personal_memory - array['dreams','interests','projects','preferences']::text[]='{}'::jsonb
 and (not personal_memory ? 'dreams' or (jsonb_typeof(personal_memory->'dreams')='string' and char_length(personal_memory->>'dreams')<=200))
 and (not personal_memory ? 'interests' or (jsonb_typeof(personal_memory->'interests')='string' and char_length(personal_memory->>'interests')<=200))
 and (not personal_memory ? 'projects' or (jsonb_typeof(personal_memory->'projects')='string' and char_length(personal_memory->>'projects')<=200))
 and (not personal_memory ? 'preferences' or (jsonb_typeof(personal_memory->'preferences')='string' and char_length(personal_memory->>'preferences')<=200))
 );
