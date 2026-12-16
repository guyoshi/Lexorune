-- Gui authorized activating World 3 (Forest) on 16/12/2026. Opens the route only for learners who finished the Village
-- (server gates from 20261216140100). No learner rows or approvals are created. The Forest Guardian contract stays DISABLED:
-- the app does not call guardian-forest yet and it still needs calibration.
do $$ begin
 if (select count(*) from public.curriculum_phases where world_id='forest' and curriculum_version='0.1.0')<>10 then raise exception 'incomplete forest phases';end if;
 if (select count(*) from public.curriculum_locale_phases where world_id='forest' and route_version='0.1.0' and target_locale in ('en-GB','en-US','es-ES','es-MX'))<>36 then raise exception 'incomplete forest routes';end if;
 if (select count(*) from lexorune_private.locale_activity_keys where phase_id like 'forest.%')<>2142 then raise exception 'missing forest answer keys';end if;
 if exists(select 1 from public.curriculum_locale_phases r cross join (values('practice'),('transfer'),('retention')) m(mode) where r.world_id='forest' and r.route_version='0.1.0' and not exists(select 1 from lexorune_private.locale_activity_keys k where k.phase_id=r.phase_id and k.target_locale=r.target_locale and k.route_version=r.route_version and k.mode=m.mode)) then raise exception 'missing forest activity keys';end if;
 if not exists(select 1 from public.world_prerequisites where world_id='forest') then raise exception 'missing forest prerequisite';end if;
 if exists(select 1 from public.guardian_assessment_contracts where world_id='forest' and enabled) then raise exception 'forest guardian must stay disabled';end if;
end $$;
update public.curriculum_worlds set enabled=true where id='forest' and curriculum_version='0.1.0';
update public.curriculum_phases set enabled=true where world_id='forest' and curriculum_version='0.1.0';
update public.curriculum_locale_phases set released=true where world_id='forest' and route_version='0.1.0' and target_locale in ('en-GB','en-US','es-ES','es-MX');
