-- Explicit, self-service reset. No current learner is reset by this migration.
-- Narrow definer required to remove protected evidence and server-only connections atomically.
create function public.lexorune_reset_my_data(p_confirmation text)
returns uuid[] language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); removed uuid[];
begin
 if uid is null or p_confirmation is distinct from 'RESET_LEXORUNE' then
  raise exception 'explicit confirmation required' using errcode='42501';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,0));
 select coalesce(array_agg(id),array[]::uuid[]) into removed from public.adventures where user_id=uid;
 delete from public.github_exchange_connections where user_id=uid;
 delete from public.drive_exchange_connections where user_id=uid;
 -- All per-adventure evidence, packs, attempts, sync documents and reports cascade.
 delete from public.adventures where user_id=uid;
 delete from public.profiles where user_id=uid;
 return removed;
end $$;
revoke all on function public.lexorune_reset_my_data(text) from public,anon,authenticated;
grant execute on function public.lexorune_reset_my_data(text) to authenticated;
