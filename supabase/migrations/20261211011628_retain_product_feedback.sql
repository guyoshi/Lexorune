begin;
-- Retain feedback without a time-based expiry; explicit deletion and account erasure remain available.
create or replace function public.studio_product_feedback(p_offset integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc,r.id),'[]'::jsonb) from (select id,category,message,phase,variant,context,rating,created_at from lexorune_feedback_private.reports order by created_at desc,id limit 20 offset greatest(0,coalesce(p_offset,0))) r
$$;
-- Compatibility with existing installations: the old age-based purge is now harmless.
create or replace function public.studio_purge_product_feedback() returns bigint language sql security invoker set search_path='' as $$select 0::bigint$$;
revoke all on function public.studio_product_feedback(integer),public.studio_purge_product_feedback() from public,anon,authenticated;
grant execute on function public.studio_product_feedback(integer),public.studio_purge_product_feedback() to service_role;
commit;