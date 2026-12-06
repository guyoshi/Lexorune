-- Independent review evidence; never used by curriculum approval triggers.
create table public.lesson_review_attempts(
 id uuid primary key,
 adventure_id uuid not null,
 user_id uuid not null default auth.uid(),
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 route_version text not null check(length(route_version) between 1 and 32),
 item_id text not null check(item_id ~ '^[a-z0-9][a-z0-9-]{0,119}$'),
 modality text not null check(modality in ('writing','recognition','listening')),
 result text not null check(result in ('correct','incorrect')),
 created_at timestamptz not null default now(),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.lesson_review_attempts enable row level security;
revoke all on public.lesson_review_attempts from public,anon,authenticated;
grant select on public.lesson_review_attempts to authenticated;
grant insert(id,adventure_id,target_locale,route_version,item_id,modality,result) on public.lesson_review_attempts to authenticated;
create policy "owner reads lesson review attempts" on public.lesson_review_attempts for select to authenticated using ((select auth.uid())=user_id);
create policy "owner inserts lesson review attempts" on public.lesson_review_attempts for insert to authenticated with check (
 (select auth.uid())=user_id and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=lesson_review_attempts.target_locale)
 and exists(select 1 from public.curriculum_worlds w where w.id='island' and w.curriculum_version=lesson_review_attempts.route_version)
);
create index lesson_review_attempts_scope on public.lesson_review_attempts(adventure_id,target_locale,route_version,created_at,id);
comment on table public.lesson_review_attempts is 'Append-only client-graded warm-up history, never authoritative mastery or unlock evidence. No raw answers stored.';
create function public.lexorune_lesson_review_history(p_adventure_id uuid,p_target_locale text,p_route_version text)
returns table(id uuid,phase_id text,mode text,step_id text,result text,feedback_note text,created_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select r.id,s.phase_id,s.mode,r.step_id,r.result,r.feedback_note,r.created_at
 from public.island_study_receipts r join public.island_study_runs s on s.id=r.run_id
 join public.adventures a on a.id=s.adventure_id
 where s.adventure_id=p_adventure_id and a.user_id=auth.uid() and a.target_locale=p_target_locale
 and s.target_locale=p_target_locale and s.route_version=p_route_version
$$;
revoke all on function public.lexorune_lesson_review_history(uuid,text,text) from public,anon;
grant execute on function public.lexorune_lesson_review_history(uuid,text,text) to authenticated;
