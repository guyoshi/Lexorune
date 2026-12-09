-- Entire file runs inside a rollback-only transaction on a freshly migrated
-- disposable Supabase local stack. Never run on a linked or hosted database.
do $$
begin
 if current_setting('lexorune.disposable_fixture',true) is distinct from 'greeting-full-stack' then raise exception 'explicit disposable fixture marker required';end if;
 if inet_server_addr() is null or not (inet_server_addr()<<inet '127.0.0.0/8' or inet_server_addr()<<inet '172.16.0.0/12' or inet_server_addr()<<inet '192.168.0.0/16' or inet_server_addr()<<inet '10.0.0.0/8' or inet_server_addr()='::1'::inet) then raise exception 'local test network required';end if;
 if exists(select 1 from auth.users) or exists(select 1 from public.adventures) then raise exception 'fresh empty database required';end if;
end $$;
insert into auth.users(id,email) values
 ('d2000000-0000-4000-8000-000000000001','greet-legacy-1@example.invalid'),
 ('d2000000-0000-4000-8000-000000000002','greet-legacy-2@example.invalid'),
 ('d4000000-0000-4000-8000-000000000001','greet-candidate-1@example.invalid'),
 ('d4000000-0000-4000-8000-000000000002','greet-candidate-2@example.invalid'),
 ('d4000000-0000-4000-8000-000000000003','greet-candidate-3@example.invalid'),
 ('d4000000-0000-4000-8000-000000000004','greet-candidate-4@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values
 ('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15),
 ('d1000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000002','es','es-MX','pt-BR','travel','beginner',15),
 ('d3000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15),
 ('d3000000-0000-4000-8000-000000000002','d4000000-0000-4000-8000-000000000002','en','en-US','pt-BR','travel','beginner',15),
 ('d3000000-0000-4000-8000-000000000003','d4000000-0000-4000-8000-000000000003','es','es-ES','pt-BR','travel','beginner',15),
 ('d3000000-0000-4000-8000-000000000004','d4000000-0000-4000-8000-000000000004','es','es-MX','pt-BR','travel','beginner',15);
do $$
declare a record; req uuid; slots jsonb;
begin
 for a in select id,user_id,target_locale from public.adventures order by id loop
  perform set_config('request.jwt.claim.sub',a.user_id::text,true);
  execute 'set local role authenticated';
  if exists(select 1 from public.lexorune_locale_route(a.id) where state in ('available','approved')) then raise exception 'unpacked route accessible';end if;
  begin
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet','practice');
   raise exception 'unpacked practice accepted';
  exception when insufficient_privilege then null;end;
  begin
   insert into public.world_pack_requests(adventure_id,world_id) values(a.id,'village');
   raise exception 'disabled village pack accepted';
  exception when insufficient_privilege then null;end;
  insert into public.world_pack_requests(adventure_id,world_id) values(a.id,'island') returning id into req;
  select jsonb_object_agg(phase_id,jsonb_build_object('context','travel','phrase',phrase_options->>0)) into slots from public.curriculum_locale_phases where target_locale=a.target_locale and world_id='island' and route_version='0.1.0';
  insert into public.world_teaching_packs(request_id,slots) values(req,slots);
  if not exists(select 1 from public.lexorune_locale_route(a.id) where phase_id='island.greet' and state='available') then raise exception 'valid pack did not unlock greeting';end if;
  if exists(select 1 from public.lexorune_locale_route(a.id) where phase_id='island.courtesy' and state in ('available','approved')) then raise exception 'courtesy unlocked before greeting';end if;
  execute 'reset role';
 end loop;
end $$;
