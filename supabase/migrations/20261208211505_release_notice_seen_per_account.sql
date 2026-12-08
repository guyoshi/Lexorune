create table public.release_notice_seen(
 user_id uuid not null references auth.users(id) on delete cascade,
 version text not null check(version ~ '^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$'),
 seen_at timestamptz not null default now(),
 primary key(user_id,version)
);
alter table public.release_notice_seen enable row level security;
revoke all on public.release_notice_seen from public,anon,authenticated;
grant select,insert on public.release_notice_seen to authenticated;
create policy release_seen_read_own on public.release_notice_seen for select to authenticated using ((select auth.uid())=user_id);
create policy release_seen_insert_own on public.release_notice_seen for insert to authenticated with check ((select auth.uid())=user_id);

