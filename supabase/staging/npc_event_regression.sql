-- Included inside the Guardian rollback-only fixture, after a synthetic rescue.
\ir npc_event_preview.sql
\i :npc_rules_file
insert into public.curriculum_phases(id) values('island.name');
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options)
values('en-GB','island.name','island','0.1.0',3,true,'[]','["fixture"]');
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version)
values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.name','en-GB','0.1.0');
set local role authenticated;
select set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
do $$
declare a uuid:='d1000000-0000-4000-8000-000000000001';rid uuid:='d3000000-0000-4000-8000-000000000001';res record;
begin
 begin perform * from lexorune_private.npc_preview_events;raise exception 'direct table read allowed';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.npc_preview_rules;raise exception 'rules exposed';exception when insufficient_privilege then null;end;
 begin delete from lexorune_private.npc_preview_events;raise exception 'direct write allowed';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.npc_preview_append(a,2,0,gen_random_uuid(),'dog.hello');raise exception 'unrescued resident allowed';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.npc_preview_append(a,2,0,gen_random_uuid(),'npc.rabbit.favorite_food.reveal');raise exception 'missing evidence accepted';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.npc_preview_append(a,2,0,gen_random_uuid(),'rabbit.hello','invalid');raise exception 'forged choice accepted';exception when invalid_parameter_value then null;end;
 begin perform * from lexorune_private.npc_preview_append(a,1,0,gen_random_uuid(),'rabbit.hello');raise exception 'old catalogue accepted';exception when invalid_parameter_value then null;end;
 select * into res from lexorune_private.npc_preview_append(a,2,0,rid,'rabbit.hello');
 if res.status<>'applied' or res.revision<>1 then raise exception 'append failed';end if;
 select * into res from lexorune_private.npc_preview_append(a,2,0,rid,'rabbit.hello');
 if res.status<>'replay' or res.revision<>1 then raise exception 'retry failed';end if;
 begin perform * from lexorune_private.npc_preview_append(a,2,0,rid,'dog.hello');raise exception 'request mutation accepted';exception when invalid_parameter_value then null;end;
 select * into res from lexorune_private.npc_preview_append(a,2,0,gen_random_uuid(),'rabbit.hello');
 if res.status<>'conflict' or res.revision<>1 then raise exception 'stale client accepted';end if;
 select * into res from lexorune_private.npc_preview_append(a,2,1,gen_random_uuid(),'rabbit.hello');
 if res.status<>'unchanged' or res.revision<>1 then raise exception 'duplicate event';end if;
 if (select count(*) from lexorune_private.npc_preview_read(a,2))<>1 then raise exception 'readback failed';end if;
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000002',true);
 begin perform * from lexorune_private.npc_preview_read(a,2);raise exception 'cross-account read';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.npc_preview_append(a,2,1,gen_random_uuid(),'rabbit.hello');raise exception 'cross-account write';exception when insufficient_privilege then null;end;
 begin perform * from lexorune_private.npc_preview_read('d1000000-0000-4000-8000-000000000002',2);raise exception 'unrescued adventure read';exception when insufficient_privilege then null;end;
end $$;
reset role;
-- Synthetic later world evidence is inserted only in this rolled-back fixture; no real release.
insert into public.curriculum_worlds values('city',true,'0.1.0');
insert into public.curriculum_phases(id) values('city.menu');
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options)
values('en-GB','city.menu','city','0.1.0',1,true,'[]','["fixture"]');
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version)
values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','city.menu','en-GB','0.1.0');
set local role authenticated;
select set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
do $$
declare a uuid:='d1000000-0000-4000-8000-000000000001';res record;
begin
 select * into res from lexorune_private.npc_preview_append(a,2,1,gen_random_uuid(),'npc.rabbit.favorite_food.reveal');
 if res.status<>'applied' or res.revision<>2 then raise exception 'later event failed';end if;
 if (select array_agg(node_id order by seq) from lexorune_private.npc_preview_read(a,2))<>array['rabbit.hello','npc.rabbit.favorite_food.reveal'] then raise exception 'resume order failed';end if;
end $$;
reset role;
update public.guardian_rescue_preview_contracts set enabled=false;
set local role authenticated;
do $$ begin
 begin perform * from lexorune_private.npc_preview_read('d1000000-0000-4000-8000-000000000001',2);raise exception 'disabled access allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform * from lexorune_private.npc_preview_read('d1000000-0000-4000-8000-000000000001',2);raise exception 'anon access allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
