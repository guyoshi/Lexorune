-- Personal memory is account-scoped; transport and evidence stay adventure-scoped.
lock table public.ai_exchange_preferences in share row exclusive mode;
do $$ begin
 if exists(select 1 from public.ai_exchange_preferences where personalisation_consent or interest is not null or interest_detail is not null or share_interest or personal_memory<>'{}'::jsonb) then
  raise exception 'review legacy optional memory before migration';
 end if;
end $$;
create table public.learner_personal_memory(
 user_id uuid primary key default auth.uid() references public.profiles(user_id) on delete cascade,
 personalisation_consent boolean not null default false,
 personalisation_consent_at timestamptz,
 revision integer not null default 1 check(revision>0),
 interest text check(interest in ('games','films','travel','nature','food','sport','reading')),
 interest_detail text,
 memory_questions_enabled boolean not null default false,
 interest_question_state text not null default 'unasked' check(interest_question_state in ('unasked','answered','skipped','complete')),
 interest_prompt_run_id uuid,
 specific_question_asked boolean not null default false,
 personal_memory jsonb not null default '{}'::jsonb,
 check(interest_detail is null or (interest is not null and case interest when 'games' then interest_detail in ('fantasy','adventure','strategy') when 'films' then interest_detail in ('fantasy','adventure') when 'travel' then interest_detail in ('cities','parks','local_food') when 'nature' then interest_detail='parks' when 'food' then interest_detail='local_food' when 'sport' then interest_detail='team_sport' when 'reading' then interest_detail in ('fantasy','stories') else false end)),
 check(personalisation_consent or (interest is null and interest_detail is null and not memory_questions_enabled and personal_memory='{}'::jsonb and not specific_question_asked and interest_question_state='unasked' and interest_prompt_run_id is null)),
 check(jsonb_typeof(personal_memory)='object' and personal_memory - array['dreams','interests','projects','preferences']::text[]='{}'::jsonb
 and (not personal_memory ? 'dreams' or (jsonb_typeof(personal_memory->'dreams')='string' and char_length(personal_memory->>'dreams')<=200))
 and (not personal_memory ? 'interests' or (jsonb_typeof(personal_memory->'interests')='string' and char_length(personal_memory->>'interests')<=200))
 and (not personal_memory ? 'projects' or (jsonb_typeof(personal_memory->'projects')='string' and char_length(personal_memory->>'projects')<=200))
 and (not personal_memory ? 'preferences' or (jsonb_typeof(personal_memory->'preferences')='string' and char_length(personal_memory->>'preferences')<=200)))
);
alter table public.learner_personal_memory enable row level security;
revoke all on public.learner_personal_memory from public,anon,authenticated;
grant select,insert,update on public.learner_personal_memory to authenticated;
create policy "owner global personal memory" on public.learner_personal_memory for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function public.lexorune_global_memory_stamp() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.personalisation_consent and not exists(select 1 from public.profiles p where p.user_id=new.user_id and p.birth_date is not null and p.birth_date <= (current_date-interval '18 years')::date) then
  raise exception 'personalisation_adult_pilot' using errcode='42501';
 end if;
 if tg_op='INSERT' then
  new.revision:=1; new.personalisation_consent_at:=case when new.personalisation_consent then now() else null end;
 else
  new.revision:=old.revision+1; new.personalisation_consent_at:=case when not new.personalisation_consent then null when not old.personalisation_consent then now() else old.personalisation_consent_at end;
 end if;
 return new;
end $$;
revoke all on function public.lexorune_global_memory_stamp() from public,anon,authenticated;
create trigger lexorune_global_memory_stamp before insert or update on public.learner_personal_memory for each row execute function public.lexorune_global_memory_stamp();
-- Retain historical columns/transport, reject shadow memory writes.
alter table public.ai_exchange_preferences add constraint global_memory_only check(not personalisation_consent and interest is null and interest_detail is null and not share_interest and not memory_questions_enabled and personal_memory='{}'::jsonb and not specific_question_asked);
