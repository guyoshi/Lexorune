-- Actual learner RPC migration, exercised in an isolated fixture only.
do $$ begin if current_database()<>'lexorune_greeting_fixture' then raise exception 'disposable database required';end if;end $$;
begin;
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
set local role authenticated;
do $$
declare a record; j jsonb; rid uuid; owner_a uuid:='d1000000-0000-4000-8000-000000000001';
begin
 for a in select * from (values
 ('d1000000-0000-4000-8000-000000000001'::uuid,'d2000000-0000-4000-8000-000000000001','en-GB'),
 ('d1000000-0000-4000-8000-000000000002'::uuid,'d2000000-0000-4000-8000-000000000002','es-MX'),
 ('d1000000-0000-4000-8000-000000000003'::uuid,'d2000000-0000-4000-8000-000000000001','en-US'),
 ('d1000000-0000-4000-8000-000000000004'::uuid,'d2000000-0000-4000-8000-000000000002','es-ES')) t(id,uid,loc)
 loop
  perform set_config('request.jwt.claim.sub',a.uid,true);
  j:=public.lexorune_sanctuary_read_v1(a.id,2);
  if j->>'locale'<>a.loc or j->>'adventureId'<>a.id::text or j->'events'<>'[]'::jsonb or j->>'introSeen'<>'false' then raise exception 'bad initial stream %',a.loc;end if;
  begin perform public.lexorune_sanctuary_append_v1(a.id,2,0,gen_random_uuid(),'dog.hello');raise exception 'non-rabbit node accepted';exception when invalid_parameter_value then null;end;
  begin perform public.lexorune_sanctuary_append_v1(a.id,2,0,gen_random_uuid(),'npc.rabbit.favorite_food.reveal');raise exception 'missing evidence accepted';exception when insufficient_privilege then null;end;
  rid:=gen_random_uuid();
  j:=public.lexorune_sanctuary_append_v1(a.id,2,0,rid,'rabbit.hello');
  if j<> '{"status":"applied","revision":1}'::jsonb then raise exception 'append failed %',j;end if;
  j:=public.lexorune_sanctuary_append_v1(a.id,2,0,rid,'rabbit.hello');
  if j->>'status'<>'replay' then raise exception 'retry failed';end if;
  begin perform public.lexorune_sanctuary_append_v1(a.id,2,1,rid,'rabbit.hello');raise exception 'request reuse accepted';exception when invalid_parameter_value then null;end;
  j:=public.lexorune_sanctuary_append_v1(a.id,2,0,gen_random_uuid(),'rabbit.hello');
  if j<> '{"status":"conflict","revision":1}'::jsonb then raise exception 'stale client accepted';end if;
  j:=public.lexorune_sanctuary_append_v1(a.id,2,1,gen_random_uuid(),'rabbit.hello');
  if j->>'status'<>'unchanged' then raise exception 'duplicate event';end if;
  if not public.lexorune_sanctuary_intro_v1(a.id,2) or not public.lexorune_sanctuary_intro_v1(a.id,2) then raise exception 'intro failed';end if;
  j:=public.lexorune_sanctuary_read_v1(a.id,2);
  if j->>'introSeen'<>'true' or j->'events'<>jsonb_build_array(jsonb_build_object('seq',1,'nodeId','rabbit.hello','choiceId',null)) then raise exception 'resume failed %',j;end if;
 end loop;
 -- The other owner cannot read, append or acknowledge a rescued adventure.
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000002',true);
 begin perform public.lexorune_sanctuary_read_v1(owner_a,2);raise exception 'cross-owner read';exception when insufficient_privilege then null;end;
 begin perform public.lexorune_sanctuary_append_v1(owner_a,2,1,gen_random_uuid(),'rabbit.hello');raise exception 'cross-owner write';exception when insufficient_privilege then null;end;
 begin perform public.lexorune_sanctuary_intro_v1(owner_a,2);raise exception 'cross-owner intro';exception when insufficient_privilege then null;end;
 if exists(select 1 from public.lexorune_guardian_rescues(owner_a)) then raise exception 'cross-owner rescue projection';end if;
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
 begin perform public.lexorune_sanctuary_read_v1('d1000000-0000-4000-8000-000000000005',2);raise exception 'unrescued read';exception when insufficient_privilege then null;end;
 begin perform public.lexorune_sanctuary_append_v1('d1000000-0000-4000-8000-000000000005',2,0,gen_random_uuid(),'rabbit.hello');raise exception 'unrescued write';exception when insufficient_privilege then null;end;
 begin perform public.lexorune_sanctuary_intro_v1('d1000000-0000-4000-8000-000000000005',2);raise exception 'unrescued intro';exception when insufficient_privilege then null;end;
 begin perform public.lexorune_sanctuary_read_v1(owner_a,1);raise exception 'wrong catalogue';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.sanctuary_rabbit_events;raise exception 'private history exposed';exception when insufficient_privilege then null;end;
 begin update public.guardian_rescues set resident_id='dog';raise exception 'client rescue modification';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform public.lexorune_sanctuary_read_v1('d1000000-0000-4000-8000-000000000001',2);raise exception 'anonymous read';exception when insufficient_privilege then null;end;
 begin perform public.lexorune_sanctuary_append_v1('d1000000-0000-4000-8000-000000000001',2,0,gen_random_uuid(),'rabbit.hello');raise exception 'anonymous write';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
do $$ begin if exists(select 1 from lexorune_private.sanctuary_rabbit_events) or exists(select 1 from lexorune_private.sanctuary_rabbit_visits) or exists(select 1 from public.guardian_rescues) then raise exception 'fixture did not roll back';end if;end $$;
