-- Fixture-only: starts have already been validated; candidate run is open.
do $$
declare r uuid; k text; k1 text; rid uuid:=gen_random_uuid();rid2 uuid:=gen_random_uuid(); a uuid:='d3000000-0000-4000-8000-000000000002'; v jsonb; recovered jsonb; other_run uuid; other_step text;
begin
 select id into strict r from public.island_study_runs where adventure_id=a and mode='practice' and completed_at is null and content_revision='greet-core-candidate-1';
 select step_id into strict k from lexorune_private.phase_revision_keys where target_locale='en-US' and phase_id='island.greet' and content_revision='greet-core-candidate-1' and mode='practice' and ordinal=0;
 select step_id into strict k1 from lexorune_private.phase_revision_keys where target_locale='en-US' and phase_id='island.greet' and content_revision='greet-core-candidate-1' and mode='practice' and ordinal=1;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 execute 'set local role authenticated';
 if public.lexorune_get_greeting_receipt_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k) is not null then raise exception 'phantom receipt';end if;
 -- New starts are disabled, but a pinned session can still submit.
 v:=public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k,'continue');
 if v->'receipt'->>'result'<>'ungraded' or (v->'run'->>'cursor')::int<>1 then raise exception 'candidate receipt failed';end if;
 if v->'receipt' ? 'answer' or v->'receipt' ? 'user_id' then raise exception 'receipt leaks private data';end if;
 begin
  perform public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k,'continue');
  raise exception 'duplicate write accepted';
 exception when unique_violation then null;end;
 begin
  perform public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k,'skip');
  raise exception 'conflicting answer accepted';
 exception when unique_violation then null;end;
 begin
  perform public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid2,0,k,'continue');
  raise exception 'duplicate ordinal accepted';
 exception when unique_violation then null;end;
 recovered:=public.lexorune_get_greeting_receipt_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k);
 if recovered is distinct from v then raise exception 'lost response recovery differs';end if;
 if public.lexorune_get_greeting_receipt_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,1,k) is not null then raise exception 'wrong receipt ordinal leaked';end if;
 begin
  perform public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid2,2,k1,'continue');
  raise exception 'out of order activity accepted';
 exception when invalid_parameter_value then null;end;
 begin
  perform public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid2,1,k,'continue');
  raise exception 'wrong activity accepted';
 exception when invalid_parameter_value then null;end;
 begin
  perform public.lexorune_get_greeting_run_v1(a,'en-US',r,'legacy-0.1.0','greeting-revision-v1');
  raise exception 'wrong revision accepted';
 exception when insufficient_privilege then null;end;
 v:=public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid2,1,k1,'continue');
 if (v->'run'->>'cursor')::int<>2 then raise exception 'second receipt failed';end if;
 recovered:=public.lexorune_get_greeting_receipt_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k);
 if recovered->'receipt'->>'id'<>rid::text or (recovered->'run'->>'cursor')::int<>2 then raise exception 'recovery not current';end if;
 v:=public.lexorune_get_greeting_run_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1');
 if jsonb_array_length(v->'receipts')<>2 or v->'revision_evidence'->>'transfer_run_id' is null then raise exception 'run or revision evidence missing';end if;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000003',true);
 begin
  perform public.lexorune_get_greeting_receipt_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',rid,0,k);
  raise exception 'foreign receipt leaked';
 exception when insufficient_privilege then null;end;
 begin
  perform public.lexorune_submit_greeting_v1(a,'en-US',r,'greet-core-candidate-1','greeting-revision-v1',gen_random_uuid(),2,k,'continue');
  raise exception 'foreign write accepted';
 exception when insufficient_privilege then null;end;
 execute 'reset role';
 if exists(select 1 from public.island_study_receipts where id in (rid,rid2) and answer is not null) then raise exception 'raw answer retained';end if;
 if (select cursor from public.island_study_runs where id=r)<>2 or (select count(*) from public.island_study_receipts where run_id=r)<>2 then raise exception 'duplicate mutation';end if;
 -- New client can use the same receipt API for a legacy session.
 select id into strict other_run from public.island_study_runs where adventure_id='d3000000-0000-4000-8000-000000000001' and mode='practice' and completed_at is null;
 select step_id into strict other_step from lexorune_private.locale_activity_keys where target_locale='en-GB' and phase_id='island.greet' and route_version='0.1.0' and mode='practice' and ordinal=0;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000001',true);
 execute 'set local role authenticated';
 v:=public.lexorune_submit_greeting_v1('d3000000-0000-4000-8000-000000000001','en-GB',other_run,'legacy-0.1.0','greeting-revision-v1',gen_random_uuid(),0,other_step,'continue');
 if (v->'run'->>'cursor')::int<>1 then raise exception 'legacy receipt API failed';end if;
 v:=public.lexorune_get_greeting_run_v1('d3000000-0000-4000-8000-000000000001','en-GB',other_run,'legacy-0.1.0','greeting-revision-v1');
 if v->'revision_evidence' is distinct from 'null'::jsonb then raise exception 'legacy access mistaken for candidate evidence';end if;
 execute 'reset role';
end $$;
