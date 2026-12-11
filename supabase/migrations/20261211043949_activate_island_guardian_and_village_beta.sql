-- Creator explicitly authorizes real beta progression. No learner rows or approvals are fabricated.
do $$ begin
 if (select count(*) from public.guardian_assessment_contracts where world_id='island' and content_revision='island-guardian-audio-v2' and target_locale in ('en-GB','en-US','es-ES','es-MX'))<>4 then raise exception 'missing guardian contracts';end if;
 if (select count(*) from public.curriculum_locale_phases where world_id='island' and route_version='0.1.0' and released)<>48 then raise exception 'incomplete island routes';end if;
 if (select count(*) from public.curriculum_locale_phases where world_id='village' and route_version='0.1.0' and target_locale in ('en-GB','en-US','es-ES','es-MX'))<>38 then raise exception 'incomplete village routes';end if;
 if exists(select 1 from public.curriculum_locale_phases r cross join (values('practice'),('transfer'),('retention')) m(mode) where r.world_id='village' and r.route_version='0.1.0' and not exists(select 1 from lexorune_private.locale_activity_keys k where k.phase_id=r.phase_id and k.target_locale=r.target_locale and k.route_version=r.route_version and k.mode=m.mode)) then raise exception 'missing village activity keys';end if;
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='guardian_audio_deliveries' and column_name='source') then raise exception 'device audio migration required';end if;
end $$;
update public.guardian_assessment_contracts set enabled=true where world_id='island' and content_revision='island-guardian-audio-v2' and target_locale in ('en-GB','en-US','es-ES','es-MX');
update public.curriculum_worlds set enabled=true where id='village' and curriculum_version='0.1.0';
update public.curriculum_phases set enabled=true where world_id='village' and curriculum_version='0.1.0';
update public.curriculum_locale_phases set released=true where world_id='village' and route_version='0.1.0' and target_locale in ('en-GB','en-US','es-ES','es-MX');

