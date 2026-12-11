create function lexorune_guardian_private.eligible_island_v2(p_adventure uuid,p_user uuid,p_locale text)
returns boolean language sql stable security definer set search_path='' as $$
 select lexorune_guardian_private.owns_adventure(p_adventure,p_user,p_locale)
 and exists(select 1 from public.guardian_assessment_contracts c where c.world_id='island' and c.target_locale=p_locale and c.content_revision='island-guardian-audio-v2' and c.enabled)
 and exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision and pa.user_id=p.user_id where p.adventure_id=p_adventure and p.user_id=p_user and p.world_id='island' and p.target_locale=p_locale and p.curriculum_version='0.1.0')
 and (select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=p_locale and i.route_version='0.1.0' and i.released)=12
 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=p_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=p_adventure and a.user_id=p_user and a.target_locale=p_locale and a.phase_id=i.phase_id and a.route_version=i.route_version));
$$;
revoke all on function lexorune_guardian_private.eligible_island_v2(uuid,uuid,text) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.eligible_island_v2(uuid,uuid,text) to service_role;
create or replace function public.lexorune_guardian_eligible_v2(p_adventure uuid,p_user uuid,p_locale text)
returns boolean language sql stable security invoker set search_path='' as $$select lexorune_guardian_private.eligible_island_v2(p_adventure,p_user,p_locale)$$;
create or replace function public.lexorune_guardian_begin_v2(p_adventure uuid,p_user uuid,p_locale text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare r uuid; f integer;
begin
 if not public.lexorune_guardian_eligible_v2(p_adventure,p_user,p_locale) then return null;end if;
 perform pg_advisory_xact_lock(hashtextextended('guardian-v2:'||p_adventure::text,0));
 if not public.lexorune_guardian_eligible_v2(p_adventure,p_user,p_locale) then return null;end if;
 if exists(select 1 from public.guardian_rescues where adventure_id=p_adventure and target_locale=p_locale and world_id='island') then return null;end if;
 select id into r from public.guardian_assessment_runs where adventure_id=p_adventure and user_id=p_user and target_locale=p_locale and content_revision='island-guardian-audio-v2' and completed_at is null;
 if found then return r;end if;
 if (select count(*) from public.guardian_assessment_runs where user_id=p_user and started_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=10 then return null;end if;
 select count(*)%4 into f from public.guardian_assessment_runs where adventure_id=p_adventure and target_locale=p_locale and content_revision='island-guardian-audio-v2';
 insert into public.guardian_assessment_runs(adventure_id,user_id,world_id,target_locale,content_revision,form) values(p_adventure,p_user,'island',p_locale,'island-guardian-audio-v2',f) returning id into r;
 return r;
end $$;
revoke all on function public.lexorune_guardian_eligible_v2(uuid,uuid,text),public.lexorune_guardian_begin_v2(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_eligible_v2(uuid,uuid,text),public.lexorune_guardian_begin_v2(uuid,uuid,text) to service_role;
