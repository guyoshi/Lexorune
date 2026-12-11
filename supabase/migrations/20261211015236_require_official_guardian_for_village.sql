-- Preserve all existing release, curriculum and pack checks; require real guardian rescue as well.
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
 when r.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released)=12 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.target_locale=ad.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.target_locale=ad.target_locale and a.phase_id='island.boss' and a.route_version='0.1.0')) then 'locked'
 when r.world_id<>'village' and exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=r.world_id and not exists(select 1 from public.world_approvals wa where wa.adventure_id=ad.id and wa.world_id=prior.id and wa.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
  select 1 from jsonb_array_elements_text(g.group_value) m(member_id) join public.locale_phase_approvals a on a.adventure_id=ad.id and a.phase_id=m.member_id and a.target_locale=ad.target_locale and a.route_version=r.route_version)) then 'locked'
 when exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.phase_id=r.phase_id and a.target_locale=ad.target_locale and a.route_version=r.route_version) then 'approved'
 else 'available' end
 from public.adventures ad join public.curriculum_locale_phases r on r.target_locale=ad.target_locale join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version
 where w.enabled and ad.id=p_adventure_id and ad.user_id=(select auth.uid()) order by r.display_order;
$function$;

CREATE OR REPLACE FUNCTION public.lexorune_phase_access(p_adventure_id uuid)
 RETURNS TABLE(phase_id text, state text)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select p.id,case when not w.enabled or not p.enabled then 'preparing'
 when w.id='village' and not exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then 'locked'
 when exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=w.id and not exists(
  select 1 from public.world_approvals a where a.adventure_id=ad.id and a.world_id=e.prerequisite_id and a.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from public.phase_prerequisites e where e.phase_id=p.id and not exists(
  select 1 from public.phase_approvals a where a.adventure_id=ad.id and a.phase_id=e.prerequisite_id)) then 'locked'
 when exists(select 1 from public.phase_alternative_groups g where g.phase_id=p.id and not exists(
  select 1 from public.phase_alternative_members m join public.phase_approvals a on a.phase_id=m.prerequisite_id and a.adventure_id=ad.id
  where m.phase_id=g.phase_id and m.group_id=g.group_id)) then 'locked'
 when p.requires_pack and not exists(select 1 from public.world_pack_approvals a where a.adventure_id=ad.id and a.world_id=w.id and a.curriculum_version=w.curriculum_version and a.target_locale=ad.target_locale) then 'locked'
 when exists(select 1 from public.phase_approvals a where a.adventure_id=ad.id and a.phase_id=p.id) then 'approved'
 else 'available' end
 from public.curriculum_phases p join public.curriculum_worlds w on w.id=p.world_id
 join public.adventures ad on ad.id=p_adventure_id and ad.user_id=(select auth.uid());
$function$;

CREATE OR REPLACE FUNCTION public.lexorune_prepare_pack_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() or new.world_id not in ('island','village') then raise exception 'request unavailable' using errcode='42501';end if;
 select a.target_locale,w.curriculum_version into new.target_locale,new.curriculum_version
 from public.adventures a cross join public.curriculum_worlds w where a.id=new.adventure_id and a.user_id=auth.uid() and w.id=new.world_id and w.enabled for update of a;
 if not found then raise exception 'request unavailable' using errcode='42501';end if;
 if new.world_id='village' and not exists(select 1 from public.guardian_rescues g where g.adventure_id=new.adventure_id and g.user_id=new.user_id and g.target_locale=new.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then raise exception 'official guardian rescue required' using errcode='42501';end if;
 if new.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released)=12 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=new.adventure_id and a.target_locale=new.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=new.adventure_id and a.target_locale=new.target_locale and a.phase_id='island.boss' and a.route_version='0.1.0')) then raise exception 'island checkpoint required' using errcode='42501';end if;
 new.template_version:=1;new.created_at:=clock_timestamp();return new;
end $function$;
