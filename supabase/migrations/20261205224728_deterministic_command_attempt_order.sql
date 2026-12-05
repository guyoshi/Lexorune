alter table public.study_command_attempts alter column created_at set default clock_timestamp();
-- Serial generated sequence is used only for deterministic ordering of attempts, never as a public identity.
alter table public.study_command_attempts add column attempt_order bigint generated always as identity;
create or replace function public.lexorune_command_evidence(p_adventure_id uuid)
returns table(command_id text,form integer,correct boolean)
language sql stable security invoker set search_path='' as $$
 select distinct on (s.command_id,s.form) s.command_id,s.form,s.correct
 from public.study_command_attempts s join public.adventures a on a.id=s.adventure_id and a.user_id=s.user_id and a.target_locale=s.target_locale
 where a.id=p_adventure_id and a.user_id=(select auth.uid()) order by s.command_id,s.form,s.attempt_order desc;
$$;