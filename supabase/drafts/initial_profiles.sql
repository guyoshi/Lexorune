-- Draft only; not applied. Create a migration via Supabase CLI after project selection.
begin;
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text check (char_length(display_name) <= 80),
 interface_locale text not null default 'pt-BR',
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select,insert,update,delete on public.profiles to authenticated;
create policy "owner reads profile" on public.profiles for select to authenticated using ((select auth.uid())=user_id);
create policy "owner creates profile" on public.profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owner edits profile" on public.profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "owner deletes profile" on public.profiles for delete to authenticated using ((select auth.uid())=user_id);
commit;
