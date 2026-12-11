-- Revised learning is an alternative prerequisite for the existing written transfer.
-- It does not award an approval, change a grading key, or modify historical runs.
create function lexorune_private.revised_island_practice_complete(p_adventure uuid,p_user uuid,p_locale text,p_phase text,p_route text)
returns boolean language sql stable security definer set search_path='' as $$
 select p_route='0.1.0' and p_user is not null and p_user=auth.uid()
 and exists(select 1 from public.adventures a where a.id=p_adventure and a.user_id=p_user and a.target_locale=p_locale)
 and exists(select 1 from (values
 ('island.greet','island.greet'),('island.courtesy','island.courtesy.1'),('island.courtesy','island.courtesy.2'),
 ('island.name','island.name.1'),('island.name','island.name.2'),
 ('island.repair','island.repair.1'),('island.repair','island.repair.2'),('island.repair','island.repair.3'),
 ('island.state','island.state.1'),('island.state','island.state.2'),('island.identify','island.identify.1'),('island.identify','island.identify.2'),
 ('island.have','island.have.1'),('island.have','island.have.2'),('island.have','island.have.3'),
 ('island.need','island.need.1'),('island.need','island.need.2'),('island.need','island.need.3'),
 ('island.location','island.location.1'),('island.location','island.location.2'),('island.location','island.location.3'),
 ('island.help','island.help.1'),('island.help','island.help.2'),('island.help','island.help.3')
 ) required(phase,lesson) where required.phase=p_phase group by required.phase having bool_and(exists(
  select 1 from public.island_revised_learning h cross join lateral jsonb_array_elements(h.state->'runs') run
  where h.adventure_id=p_adventure and h.user_id=p_user and h.target_locale=p_locale and h.lesson_id=required.lesson and h.contract='island-revised-learning-v1'
  and run->>'mode'='practice' and run->>'phase_id'=p_phase and run->>'target_locale'=p_locale and run->>'route_version'=p_route
  and run->>'content_revision'=case when required.lesson='island.greet' then 'greet-reference-preview-3' else 'island-reference-preview-1:'||required.lesson end
  and run->>'completed_at' is not null and (run->>'cursor')::integer=(run->>'total')::integer and (run->>'total')::integer>0
  and (select count(*) from jsonb_array_elements(h.state->'receipts') r where r->>'run_id'=run->>'id')=(run->>'total')::integer
 )));
$$;
revoke all on function lexorune_private.revised_island_practice_complete(uuid,uuid,text,text,text) from public,anon,authenticated;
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
 if new.phase_id like 'village.%' then new.activity_policy:='fixed-v1';new.activity_order:=null;end if;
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

