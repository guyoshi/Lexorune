create or replace function public.sync_native_media_release_key() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
 if tg_op='DELETE' then
  delete from public.native_media_release_keys where review_key=old.review_key;
  return old;
 end if;
 if tg_op='UPDATE' and old.review_key<>new.review_key then
  delete from public.native_media_release_keys where review_key=old.review_key;
 end if;
 if new.status='approved' then
  insert into public.native_media_release_keys(review_key) values(new.review_key) on conflict do nothing;
 else
  delete from public.native_media_release_keys where review_key=new.review_key;
 end if;
 return new;
end; $$;
revoke all on function public.sync_native_media_release_key() from public,anon,authenticated;
grant execute on function public.sync_native_media_release_key() to service_role;
create trigger sync_native_media_release_delete after delete on public.studio_native_media_reviews
for each row execute function public.sync_native_media_release_key();
