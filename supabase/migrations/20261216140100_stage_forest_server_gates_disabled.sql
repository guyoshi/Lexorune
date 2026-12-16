-- World 3 (Forest) server gates, staged. The Forest stays disabled: nothing here enables it.
-- Extends four existing functions (latest definitions copied from the migrations named below):
--  lexorune_locale_route (20261214125850), lexorune_prepare_pack_request (20261214125850),
--  validate_teaching_pack (20261209110955), start_island_run (20261214131234).
-- Changes: 'forest' accepted for packs; Forest uses the same requirement-group gating as the Village
-- (no world_approvals dependency); pack request needs every released Village phase approved; Forest runs use fixed-v1.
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
 when r.world_id not in ('village','forest') and exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=r.world_id and not exists(select 1 from public.world_approvals wa where wa.adventure_id=ad.id and wa.world_id=prior.id and wa.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
  select 1 from jsonb_array_elements_text(g.group_value) m(member_id) where (m.member_id='island.boss' and exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village')) or (m.member_id<>'island.boss' and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.user_id=ad.user_id and a.phase_id=m.member_id and a.target_locale=ad.target_locale and a.route_version=r.route_version)))) then 'locked'
 when r.phase_id='island.boss' then case when exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then 'approved' else 'available' end
 when exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.phase_id=r.phase_id and a.target_locale=ad.target_locale and a.route_version=r.route_version) then 'approved'
 else 'available' end
 from public.adventures ad join public.curriculum_locale_phases r on r.target_locale=ad.target_locale join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version
 where w.enabled and ad.id=p_adventure_id and ad.user_id=(select auth.uid())
 and (r.world_id<>'village' or exists(select 1 from public.guardian_rescues g where g.adventure_id=ad.id and g.user_id=ad.user_id and g.target_locale=ad.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village'))
 order by r.display_order;
$function$;

CREATE OR REPLACE FUNCTION public.lexorune_prepare_pack_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() or new.world_id not in ('island','village','forest') then raise exception 'request unavailable' using errcode='42501';end if;
 select a.target_locale,w.curriculum_version into new.target_locale,new.curriculum_version
 from public.adventures a cross join public.curriculum_worlds w where a.id=new.adventure_id and a.user_id=auth.uid() and w.id=new.world_id and w.enabled for update of a;
 if not found then raise exception 'request unavailable' using errcode='42501';end if;
 if new.world_id='village' and not exists(select 1 from public.guardian_rescues g where g.adventure_id=new.adventure_id and g.user_id=new.user_id and g.target_locale=new.target_locale and g.world_id='island' and g.resident_id='rabbit' and g.next_world_id='village') then raise exception 'official guardian rescue required' using errcode='42501';end if;
 if new.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released and i.phase_id<>'island.boss')=11 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released and i.phase_id<>'island.boss' and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=new.adventure_id and a.user_id=new.user_id and a.target_locale=new.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version))) then raise exception 'island checkpoint required' using errcode='42501';end if;
 if new.world_id='forest' and exists(select 1 from public.curriculum_locale_phases i where i.world_id='village' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=new.adventure_id and a.user_id=new.user_id and a.target_locale=new.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) then raise exception 'village approval required' using errcode='42501';end if;
 new.template_version:=1;new.created_at:=clock_timestamp();return new;
end $function$;

CREATE OR REPLACE FUNCTION lexorune_private.validate_teaching_pack()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare req record;v_route record;v_slot jsonb;v_latest uuid;v_locale text;v_count integer;v_version text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select * into req from public.world_pack_requests where id=new.request_id and user_id=auth.uid();
 if not found or req.world_id not in ('island','village','forest') then raise exception 'request unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=req.adventure_id and user_id=auth.uid() for update;
 if not found or v_locale<>req.target_locale then raise exception 'stale locale' using errcode='42501';end if;
 if req.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=req.target_locale and i.route_version='0.1.0' and i.released)=12 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=req.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=req.adventure_id and a.target_locale=req.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=req.adventure_id and a.target_locale=req.target_locale and a.phase_id='island.boss' and a.route_version='0.1.0')) then raise exception 'island checkpoint required' using errcode='42501';end if;
 if req.world_id='forest' and exists(select 1 from public.curriculum_locale_phases i where i.world_id='village' and i.target_locale=req.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=req.adventure_id and a.user_id=req.user_id and a.target_locale=req.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) then raise exception 'village approval required' using errcode='42501';end if;
 select curriculum_version into v_version from public.curriculum_worlds where id=req.world_id and enabled;
 if not found or v_version<>req.curriculum_version then raise exception 'stale version' using errcode='42501';end if;
 select id into v_latest from public.world_pack_requests where adventure_id=req.adventure_id and user_id=auth.uid() and world_id=req.world_id and target_locale=req.target_locale and curriculum_version=req.curriculum_version order by created_at desc,id desc limit 1;
 if v_latest is distinct from req.id then raise exception 'superseded request' using errcode='22023';end if;
 if jsonb_typeof(new.slots) is distinct from 'object' or octet_length(new.slots::text)>16000 then raise exception 'bad pack' using errcode='22023';end if;
 select count(*) into v_count from public.curriculum_locale_phases where target_locale=req.target_locale and world_id=req.world_id and route_version=req.curriculum_version;
 if v_count=0 or (select count(*) from jsonb_object_keys(new.slots))<>v_count then raise exception 'incomplete pack' using errcode='22023';end if;
 for v_route in select * from public.curriculum_locale_phases where target_locale=req.target_locale and world_id=req.world_id and route_version=req.curriculum_version loop
  v_slot:=new.slots->v_route.phase_id;
  if jsonb_typeof(v_slot) is distinct from 'object' then raise exception 'missing slot' using errcode='22023';end if;
  if (select count(*) from jsonb_object_keys(v_slot))<>2 or jsonb_typeof(v_slot->'context') is distinct from 'string' or jsonb_typeof(v_slot->'phrase') is distinct from 'string' or not coalesce(v_slot->>'context' in ('community','travel','work','study','daily_life','culture'),false) or not (v_route.phrase_options ? (v_slot->>'phrase')) then raise exception 'invalid teaching slot' using errcode='22023';end if;
 end loop;
 new.adventure_id:=req.adventure_id;new.world_id:=req.world_id;new.target_locale:=req.target_locale;new.curriculum_version:=req.curriculum_version;new.pack_revision:=1;
 insert into public.world_pack_approvals(adventure_id,user_id,world_id,curriculum_version,target_locale,pack_revision)
 values(new.adventure_id,new.user_id,new.world_id,new.curriculum_version,new.target_locale,1);
 return new;
end $function$;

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
 if new.phase_id in ('island.greet','island.courtesy','island.name','island.repair','island.state','island.identify','island.have','island.need','island.location','island.help') and new.mode in ('transfer','retention') then raise exception 'official phase beta only' using errcode='42501';end if;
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
