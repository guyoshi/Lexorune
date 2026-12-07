-- Additive optional birthday, never exported to external AI.
alter table public.profiles add column birth_date date check (birth_date is null or (birth_date >= date '1900-01-01' and birth_date <= current_date));
grant select(birth_date),insert(birth_date),update(birth_date) on public.profiles to authenticated;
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
 select curriculum_version into v_version from public.curriculum_worlds where id='island';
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
 if new.mode='transfer' and not exists(select 1 from public.island_study_runs where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version and mode='practice' and completed_at is not null) then raise exception 'practice required' using errcode='42501';end if;
 if new.mode='retention' then
 select transfer_at into v_transfer from public.locale_phase_approvals where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version;
 if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;
 end if;
 return new;
end $function$;


-- Resume legacy diagnostic-first runs safely: immutable prefix, teach before all future recall.
-- The old plan never presented discover steps. Repeat prior recall after teaching, without deleting evidence.
with legacy as (
 select r.id,r.cursor,coalesce(r.activity_order[1:r.cursor],array[]::integer[]) as prefix,
 array(select k.ordinal from lexorune_private.locale_activity_keys k
 where k.phase_id=r.phase_id and k.mode='practice' and k.target_locale=r.target_locale and k.route_version=r.route_version
 and (k.kind='recall' or not(k.ordinal=any(coalesce(r.activity_order[1:r.cursor],array[]::integer[]))))
 order by case when k.kind in ('discover','repeat') then 0 when k.kind='listen' then 1 when k.kind='choose' then 2 else 3 end,k.ordinal) as suffix
 from public.island_study_runs r
 where r.completed_at is null and r.mode='practice' and r.activity_policy='adaptive-v1' and r.phase_id not in ('island.book','island.boss')
 and exists(select 1 from lexorune_private.locale_activity_keys k where k.phase_id=r.phase_id and k.mode=r.mode and k.target_locale=r.target_locale and k.route_version=r.route_version and k.ordinal=r.activity_order[1] and k.kind='recall')
)
update public.island_study_runs r set activity_order=l.prefix||l.suffix,total=cardinality(l.prefix||l.suffix) from legacy l where r.id=l.id;
