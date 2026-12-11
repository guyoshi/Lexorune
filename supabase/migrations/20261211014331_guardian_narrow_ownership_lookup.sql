begin;
create schema if not exists lexorune_guardian_private;
revoke all on schema lexorune_guardian_private from public,anon,authenticated;
grant usage on schema lexorune_guardian_private to service_role;
-- Narrow ownership lookup, rather than broadening service_role access to all adventures.
create function lexorune_guardian_private.owns_adventure(p_adventure uuid,p_user uuid,p_locale text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.adventures a where a.id=p_adventure and a.user_id=p_user and a.target_locale=p_locale)
$$;
revoke all on function lexorune_guardian_private.owns_adventure(uuid,uuid,text) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.owns_adventure(uuid,uuid,text) to service_role;
create or replace function public.lexorune_finalize_guardian(p_run_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.guardian_assessment_runs%rowtype;c public.guardian_assessment_contracts%rowtype;n integer;
begin
 select * into r from public.guardian_assessment_runs where id=p_run_id for update;
 if not found then return false;end if;
 select * into c from public.guardian_assessment_contracts where world_id=r.world_id and target_locale=r.target_locale and content_revision=r.content_revision and enabled;
 if not found then return false;end if;
 if not lexorune_guardian_private.owns_adventure(r.adventure_id,r.user_id,r.target_locale) then return false;end if;
 select count(*) into n from public.guardian_assessment_receipts e where e.run_id=r.id and e.result='correct' and e.checked_at>=r.started_at and e.checked_at<=now();
 if n<>13 then return false;end if;
 update public.guardian_assessment_runs set completed_at=coalesce(completed_at,now()) where id=r.id;
 insert into public.guardian_rescues(adventure_id,user_id,target_locale,world_id,resident_id,next_world_id,run_id)
 values(r.adventure_id,r.user_id,r.target_locale,r.world_id,c.resident_id,c.next_world_id,r.id)
 on conflict(adventure_id,target_locale,world_id) do nothing;
 return true;
end $$;
revoke all on function public.lexorune_finalize_guardian(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_finalize_guardian(uuid) to service_role;
commit;