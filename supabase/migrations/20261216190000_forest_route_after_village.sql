-- World 3 (Forest) rows joined the route after 20261216175000 and broke the learner map: forest.routine requires
-- village.profile, but the Village rows are hidden until the Island rescue, so the client graph check rejected the
-- whole route and every learner saw only "Recarregar progresso". Forest rows now leave the route until the Village is
-- finished (same rule the Village uses for the Island: rescue plus every released phase approved). Nothing is enabled
-- or written here; the Forest Guardian stays disabled.
CREATE OR REPLACE FUNCTION public.lexorune_locale_route(p_adventure_id uuid)
 RETURNS TABLE(phase_id text, display_order integer, requirement_groups jsonb, state text)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select r.phase_id,r.display_order,r.requirement_groups,case
 when not w.enabled or not r.released then 'preparing'
 when not exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision where p.adventure_id=ad.id and p.world_id=r.world_id and p.target_locale=ad.target_locale and p.curriculum_version=r.route_version) then 'locked'
 when r.world_id='village' and not exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then 'locked'
 when r.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released and i.phase_id<>'island.boss')=11 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released and i.phase_id<>'island.boss' and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.user_id=ad.user_id and a.target_locale=ad.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version))) then 'locked'
 when r.world_id='forest' and not exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then 'locked'
 when r.world_id='forest' and exists(select 1 from public.curriculum_locale_phases i where i.world_id='village' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.user_id=ad.user_id and a.target_locale=ad.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) then 'locked'
 when r.world_id not in ('village','forest') and exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=r.world_id and not exists(select 1 from public.world_approvals wa where wa.adventure_id=ad.id and wa.world_id=prior.id and wa.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
  select 1 from jsonb_array_elements_text(g.group_value) m(member_id) where (m.member_id='island.boss' and exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village')) or (m.member_id<>'island.boss' and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.user_id=ad.user_id and a.phase_id=m.member_id and a.target_locale=ad.target_locale and a.route_version=r.route_version)))) then 'locked'
 when r.phase_id='island.boss' then case when exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then 'approved' else 'available' end
 when exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.phase_id=r.phase_id and a.target_locale=ad.target_locale and a.route_version=r.route_version) then 'approved'
 else 'available' end
 from public.adventures ad join public.curriculum_locale_phases r on r.target_locale=ad.target_locale join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version
 where w.enabled and ad.id=p_adventure_id and ad.user_id=(select auth.uid())
 and (r.world_id<>'village' or exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village'))
 and (r.world_id<>'forest' or (exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='village' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.user_id=ad.user_id and a.target_locale=ad.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version))))
 order by r.display_order;
$function$;
