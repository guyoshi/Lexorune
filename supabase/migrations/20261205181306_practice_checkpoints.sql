alter table public.adventures add constraint adventures_id_owner_unique unique(id,user_id);
create table public.practice_checkpoints (
 adventure_id uuid not null,
 user_id uuid not null default auth.uid(),
 phase_id text not null check (phase_id='island.greet'),
 content_version integer not null check(content_version=1),
 revision integer not null default 1 check(revision>=1),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=24000),
 updated_at timestamptz not null default now(),
 primary key(adventure_id,phase_id),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.practice_checkpoints enable row level security;
revoke all on public.practice_checkpoints from public,anon,authenticated;
grant select on public.practice_checkpoints to authenticated;
grant insert(adventure_id,phase_id,content_version,revision,snapshot) on public.practice_checkpoints to authenticated;
grant update(revision,snapshot) on public.practice_checkpoints to authenticated;
create policy "owner reads practice" on public.practice_checkpoints for select to authenticated using ((select auth.uid())=user_id);
create policy "owner creates practice" on public.practice_checkpoints for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owner updates practice" on public.practice_checkpoints for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
comment on table public.practice_checkpoints is 'Learner-owned untrusted practice drafts; never authoritative mastery or unlock evidence.';
