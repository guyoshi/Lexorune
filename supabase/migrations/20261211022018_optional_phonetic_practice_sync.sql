-- Optional, learner-reported practice only; never consulted for approvals or rescues.
create table public.phonetic_practice_events (
 adventure_id uuid not null references public.adventures(id) on delete cascade,
 user_id uuid not null default auth.uid() references public.profiles(user_id) on delete cascade,
 target_locale text not null check (target_locale in ('en-GB','en-US','es-ES','es-MX')),
 event_id uuid not null,
 skill text not null,
 result text not null,
 created_at timestamptz not null default now(),
 primary key(adventure_id,target_locale,event_id),
 check ((skill='reveal' and result='revealed') or
 (result in ('correct','incorrect','unavailable') and
 ((target_locale in ('en-GB','en-US') and skill in ('theta','eth','kit-fleece')) or
  (target_locale in ('es-ES','es-MX') and skill in ('a-o','e-i','a-e')))))
);
alter table public.phonetic_practice_events enable row level security;
revoke all on public.phonetic_practice_events from public,anon,authenticated;
grant select on public.phonetic_practice_events to authenticated;
grant insert(adventure_id,target_locale,event_id,skill,result) on public.phonetic_practice_events to authenticated;
create index phonetic_practice_owner_recent on public.phonetic_practice_events(user_id,adventure_id,target_locale,created_at desc);
create policy phonetic_practice_read_own on public.phonetic_practice_events for select to authenticated using (
 user_id=(select auth.uid()) and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=phonetic_practice_events.target_locale)
);
create policy phonetic_practice_insert_own on public.phonetic_practice_events for insert to authenticated with check (
 user_id=(select auth.uid()) and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=phonetic_practice_events.target_locale)
 and exists(select 1 from public.lexorune_locale_route(adventure_id) r where r.phase_id='island.courtesy' and r.state='approved')
);
comment on table public.phonetic_practice_events is 'Optional self-reported local phonetic exercise history, not verified evidence; no audio, no grading authority.';
