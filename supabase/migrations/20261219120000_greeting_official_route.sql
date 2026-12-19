-- Fase 6 Etapa B (19/12/2026): activate the shortened Cumprimentos lesson as
-- the official route and retire the legacy written route.
-- Official route = revised practice (content_revision greet-reference-preview-3,
-- id kept so existing runs/receipts resolve) + multimodal official phase
-- challenge (island-phase-multimodal-v1), already served by the
-- island-revised-learning and island-phase-beta Edge Functions.
-- This migration only closes the remaining legacy door and the frozen ES-MX
-- scope; it deletes nothing. Legacy island_study_runs/receipts and
-- locale_phase_approvals stay readable; hello/morning/bye evidence maps id
-- for id onto the official lesson (client history projection).
-- Apply together with redeploying island-revised-learning + island-phase-beta
-- (ES-MX greeting block in the functions mirrors phase_beta_ready below).

CREATE OR REPLACE FUNCTION lexorune_private.start_island_run()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_locale text;v_version text;v_transfer timestamptz;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=new.adventure_id and user_id=auth.uid() for update;
 if not found or not exists(select 1 from public.lexorune_locale_route(new.adventure_id) r where r.phase_id=new.phase_id and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 select r.route_version into v_version from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.enabled and w.curriculum_version=r.route_version where r.phase_id=new.phase_id and r.target_locale=v_locale and r.released;
 if not found then raise exception 'phase unavailable' using errcode='42501';end if;
 if new.phase_id='island.boss' then raise exception 'official guardian only' using errcode='42501';end if;
 if new.phase_id in ('island.courtesy','island.name','island.repair','island.state','island.identify','island.have','island.need','island.location','island.help') and new.mode in ('transfer','retention') then raise exception 'official phase beta only' using errcode='42501';end if;
 -- Fase 6 Etapa B (19/12/2026): Cumprimentos official route is the revised
 -- lesson + multimodal phase challenge. No new legacy greet runs in any mode.
 -- Existing legacy runs/receipts/approvals are preserved and stay readable;
 -- an already-open legacy practice run may still finish (receipt trigger
 -- unchanged for practice), and legacy chunk ids hello/morning/bye map id
 -- for id onto the official lesson in the client history projection.
 if new.phase_id='island.greet' then raise exception 'official revised greeting route only' using errcode='42501';end if;
 if new.phase_id like 'village.%' or new.phase_id like 'forest.%' then new.activity_policy:='fixed-v1';new.activity_order:=null;end if;
 new.target_locale:=v_locale;new.route_version:=v_version;
 select count(*) into new.total from lexorune_private.locale_activity_keys where phase_id=new.phase_id and mode=new.mode and target_locale=v_locale and route_version=v_version;
 if new.activity_policy='adaptive-v1' and new.mode='practice' and new.phase_id not in ('island.book','island.boss') then
  -- Teach each authored chunk before recognition and independent recall. Retain the adaptive spelling policy.
  select array_agg(k.ordinal order by case when k.kind in ('discover','repeat') then 0 when k.kind='listen' then 1 when k.kind='choose' then 2 else 3 end,k.ordinal)
    into new.activity_order from lexorune_private.locale_activity_keys k
    where k.phase_id=new.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_version;
  new.total:=cardinality(new.activity_order);
 end if;
 if new.total=0 then raise exception 'mode unavailable' using errcode='22023';end if;
 if new.mode='transfer' and not exists(select 1 from public.island_study_runs where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version and mode='practice' and completed_at is not null) and not lexorune_private.revised_island_practice_complete(new.adventure_id,auth.uid(),v_locale,new.phase_id,v_version) then raise exception 'practice required' using errcode='42501';end if;
 if new.mode='retention' then
 select transfer_at into v_transfer from public.locale_phase_approvals where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version;
 if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;
 end if;
 return new;
end $function$;

-- ES-MX frozen: no official Cumprimentos challenge in that locale. Other
-- phases/locales unchanged; stored ES-MX progress is preserved.
create or replace function lexorune_guardian_private.phase_beta_ready(p_adventure uuid,p_user uuid,p_locale text,p_phase text)
returns boolean language sql stable security definer set search_path='' as $$
 select not (p_phase='island.greet' and p_locale='es-MX')
 and lexorune_guardian_private.phase_beta_practiced(p_adventure,p_user,p_locale,p_phase,'0.1.0')
 and exists(select 1 from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version and w.enabled
 where r.phase_id=p_phase and r.target_locale=p_locale and r.route_version='0.1.0' and r.world_id='island' and r.released
 and not exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
 select 1 from jsonb_array_elements_text(g.group_value) m(member_id) join public.locale_phase_approvals a on a.adventure_id=p_adventure and a.user_id=p_user and a.target_locale=p_locale and a.phase_id=m.member_id and a.route_version=r.route_version)))
 and exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision and pa.user_id=p.user_id
 where p.adventure_id=p_adventure and p.user_id=p_user and p.world_id='island' and p.target_locale=p_locale and p.curriculum_version='0.1.0')
$$;
revoke all on function lexorune_guardian_private.phase_beta_ready(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.phase_beta_ready(uuid,uuid,text,text) to service_role;
