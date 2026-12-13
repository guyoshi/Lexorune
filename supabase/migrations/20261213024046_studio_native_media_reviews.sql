create table public.studio_native_media_reviews (
 admin_id uuid not null references auth.users(id) on delete cascade,
 review_key text not null check (length(review_key) between 1 and 200),
 status text not null check (status in ('pending','approved','revise','rejected')),
 native_speech boolean not null default false,
 rights boolean not null default false,
 accent boolean not null default false,
 context boolean not null default false,
 playback boolean not null default false,
 note text not null default '' check (length(note)<=500),
 updated_at timestamptz not null default now(),
 primary key(admin_id,review_key),
 check(status<>'approved' or (native_speech and rights and accent and context and playback and length(trim(note))>0))
);
alter table public.studio_native_media_reviews enable row level security;
revoke all on public.studio_native_media_reviews from public, anon, authenticated;
grant select,insert,update on public.studio_native_media_reviews to service_role;
-- Only editorial eligibility keys, never private review notes or account identifiers.
create table public.native_media_release_keys (
 review_key text primary key check(length(review_key) between 1 and 200)
);
alter table public.native_media_release_keys enable row level security;
revoke all on public.native_media_release_keys from public, anon, authenticated;
grant select on public.native_media_release_keys to authenticated;
grant select,insert,delete on public.native_media_release_keys to service_role;
create policy native_media_read_keys on public.native_media_release_keys for select to authenticated using (true);
create function public.sync_native_media_release_key() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
 if new.status='approved' then
  insert into public.native_media_release_keys(review_key) values(new.review_key) on conflict do nothing;
 else
  delete from public.native_media_release_keys where review_key=new.review_key;
 end if;
 return new;
end; $$;
revoke all on function public.sync_native_media_release_key() from public,anon,authenticated;
grant execute on function public.sync_native_media_release_key() to service_role;
create trigger sync_native_media_release_key after insert or update on public.studio_native_media_reviews
for each row execute function public.sync_native_media_release_key();
