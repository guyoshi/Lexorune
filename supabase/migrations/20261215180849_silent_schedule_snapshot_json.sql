create function public.lexorune_sync_silent_v2(p_adventure_id uuid,p_target_locale text,p_ops jsonb default '[]'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(s) order by s.item_key),'[]'::jsonb) from public.lexorune_sync_silent_v1(p_adventure_id,p_target_locale,p_ops) s
$$;
revoke all on function public.lexorune_sync_silent_v2(uuid,text,jsonb) from public,anon;
grant execute on function public.lexorune_sync_silent_v2(uuid,text,jsonb) to authenticated;
