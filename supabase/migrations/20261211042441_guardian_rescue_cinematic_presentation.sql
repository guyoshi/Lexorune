-- Acknowledgement only; never grants a rescue or changes curriculum.
create table public.guardian_rescue_presentations (
 adventure_id uuid not null,
 target_locale text not null,
 world_id text not null check(world_id='island'),
 user_id uuid not null default auth.uid() references public.profiles(user_id) on delete cascade,
 presented_at timestamptz not null default now(),
 primary key(adventure_id,target_locale,world_id),
 foreign key(adventure_id,target_locale,world_id) references public.guardian_rescues(adventure_id,target_locale,world_id) on delete cascade
);
alter table public.guardian_rescue_presentations enable row level security;
revoke all on public.guardian_rescue_presentations from public,anon,authenticated;
grant select on public.guardian_rescue_presentations to authenticated;
grant insert(adventure_id,target_locale,world_id) on public.guardian_rescue_presentations to authenticated;
create policy guardian_rescue_presentation_read on public.guardian_rescue_presentations for select to authenticated using(user_id=(select auth.uid()) and exists(select 1 from public.guardian_rescues r where r.adventure_id=guardian_rescue_presentations.adventure_id and r.target_locale=guardian_rescue_presentations.target_locale and r.world_id=guardian_rescue_presentations.world_id and r.user_id=(select auth.uid()) and r.resident_id='rabbit'));
create policy guardian_rescue_presentation_insert on public.guardian_rescue_presentations for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.guardian_rescues r where r.adventure_id=guardian_rescue_presentations.adventure_id and r.target_locale=guardian_rescue_presentations.target_locale and r.world_id=guardian_rescue_presentations.world_id and r.user_id=(select auth.uid()) and r.resident_id='rabbit' and r.next_world_id='village'));
comment on table public.guardian_rescue_presentations is 'Cosmetic first-rescue acknowledgement only, scoped to existing official rescue; never authorizes gameplay.';

