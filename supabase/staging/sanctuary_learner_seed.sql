-- Shared synthetic records for the two disposable learner tests; no production connection.
do $$ begin if current_database()<>'lexorune_greeting_fixture' then raise exception 'disposable database required';end if;end $$;
-- Seed additional locales and an unrelated owner without any rescue.
insert into public.adventures values
 ('d1000000-0000-4000-8000-000000000003','d2000000-0000-4000-8000-000000000001','en-US'),
 ('d1000000-0000-4000-8000-000000000004','d2000000-0000-4000-8000-000000000002','es-ES'),
 ('d1000000-0000-4000-8000-000000000005','d2000000-0000-4000-8000-000000000001','es-MX');
insert into public.curriculum_phases values('island.name'),('city.menu');
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options)
select l,p,'island','0.1.0',case when p='island.greet' then 1 else 2 end,true,'[]'::jsonb,'["fixture"]'::jsonb
from unnest(array['en-GB','en-US','es-ES','es-MX']) l cross join unnest(array['island.greet','island.name']) p;
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version)
select a.id,a.user_id,p,a.target_locale,'0.1.0' from public.adventures a cross join unnest(array['island.greet','island.name']) p where a.id<>'d1000000-0000-4000-8000-000000000005';
-- Privileged test-only seed: no assessor, activation, real user or production connection.
insert into public.guardian_assessment_runs(adventure_id,user_id,world_id,target_locale,content_revision,form,completed_at)
select a.id,a.user_id,'island',a.target_locale,'island-guardian-audio-v1',0,now() from public.adventures a where a.id<>'d1000000-0000-4000-8000-000000000005';
insert into public.guardian_rescues(adventure_id,user_id,target_locale,world_id,resident_id,next_world_id,run_id)
select r.adventure_id,r.user_id,r.target_locale,'island','rabbit','village',r.id from public.guardian_assessment_runs r;
