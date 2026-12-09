-- Runs after candidate assessment regression; never on production.
-- The old direct-table protocol must not select candidate content automatically.
update lexorune_private.phase_content_revisions set enabled=true where content_revision='greet-core-candidate-1';
set local role authenticated;
do $$
declare legacy_id uuid; candidate_id uuid; payload jsonb;
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000001',true);
 insert into public.island_study_runs(adventure_id,phase_id,mode) values('d3000000-0000-4000-8000-000000000001','island.greet','practice') returning id into legacy_id;
 if not exists(select 1 from public.island_study_runs where id=legacy_id and content_revision='legacy-0.1.0' and total=15) then raise exception 'old client got new bank';end if;
 payload:=public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000001','en-GB','practice','greeting-revision-v1');
 if payload->>'id'<>legacy_id::text or payload->>'content_revision'<>'legacy-0.1.0' then raise exception 'new client failed to resume legacy';end if;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 payload:=public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000002','en-US','practice','greeting-revision-v1');
 candidate_id:=(payload->>'id')::uuid;
 if candidate_id is null or payload->>'content_revision'<>'greet-core-candidate-1' or (payload->>'total')::int<>35 or (payload->>'cursor')::int<>0 then raise exception 'explicit candidate start failed';end if;
 if payload ? 'answers' or payload ? 'user_id' then raise exception 'unnecessary RPC fields';end if;
 if exists(select 1 from public.island_study_runs where id=candidate_id) then raise exception 'old client saw candidate run';end if;
 if (public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000002','en-US','practice','greeting-revision-v1')->>'id')::uuid<>candidate_id then raise exception 'retry created duplicate run';end if;
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode) values('d3000000-0000-4000-8000-000000000002','island.greet','practice');
  raise exception 'old client duplicated candidate run';
 exception when unique_violation then null;end;
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode,content_revision) values('d3000000-0000-4000-8000-000000000002','island.greet','retention','greet-core-candidate-1');
  raise exception 'direct client forged revision';
 exception when insufficient_privilege then null;end;
 begin
  perform public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000002','en-US','practice','unsupported');
  raise exception 'unknown protocol accepted';
 exception when invalid_parameter_value then null;end;
 begin
  perform public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000002','en-GB','practice','greeting-revision-v1');
  raise exception 'wrong locale accepted';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000003',true);
 begin
  perform public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000002','en-US','practice','greeting-revision-v1');
  raise exception 'foreign start accepted';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
-- Test that old direct submission cannot mutate a candidate even with its real step ID.
do $$
declare r uuid;k text;
begin
 select id into strict r from public.island_study_runs where adventure_id='d3000000-0000-4000-8000-000000000002' and mode='practice' and completed_at is null;
 select step_id into strict k from lexorune_private.phase_revision_keys where target_locale='en-US' and phase_id='island.greet' and content_revision='greet-core-candidate-1' and mode='practice' and ordinal=0;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 execute 'set local role authenticated';
 begin
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),r,0,k,'continue');
  raise exception 'direct candidate submission accepted';
 exception when insufficient_privilege then null;end;
 execute 'reset role';
 if not exists(select 1 from public.island_study_runs where id=r and cursor=0) or exists(select 1 from public.island_study_receipts where run_id=r) then raise exception 'blocked direct submission mutated run';end if;
end $$;
update lexorune_private.phase_content_revisions set enabled=false where content_revision='greet-core-candidate-1';
set local role authenticated;
do $$
declare payload jsonb;
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 payload:=public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000002','en-US','practice','greeting-revision-v1');
 if payload->>'content_revision'<>'greet-core-candidate-1' then raise exception 'disabled revision lost open run';end if;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000003',true);
 begin
  perform public.lexorune_start_greeting_v1('d3000000-0000-4000-8000-000000000003','es-ES','practice','greeting-revision-v1');
  raise exception 'disabled revision silently started';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
