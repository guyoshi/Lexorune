-- Run inside the rollback-only revision experiment.
do $$
begin
 if exists(select s.* from public.fixture_legacy_snapshot s except select r.id,r.adventure_id,r.user_id,r.phase_id,r.target_locale,r.route_version,r.mode,r.cursor,r.total,r.correct,r.created_at,r.completed_at,r.passed,r.activity_policy,r.activity_order from public.island_study_runs r) then raise exception 'historical run changed';end if;
 if exists(select * from public.fixture_approval_snapshot except select * from public.locale_phase_approvals) then raise exception 'approval changed';end if;
 if exists(select * from public.fixture_receipt_snapshot except select * from public.island_study_receipts) then raise exception 'receipt changed';end if;
end $$;
set local role authenticated;
do $$
declare r uuid; v_result text; new_run uuid;
begin
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
 select id into strict r from public.island_study_runs where adventure_id='d1000000-0000-4000-8000-000000000001' and cursor=1 and total=15 and content_revision='legacy-0.1.0';
 begin
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer)
  values(gen_random_uuid(),r,1,'island.greet.greet-core-candidate-1.practice.repeat.hello','continue');
  raise exception 'candidate step accepted in legacy run';
 exception when invalid_parameter_value then null;end;
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer)
 values(gen_random_uuid(),r,1,'island.greet.repeat.hello','continue') returning result into v_result;
 if v_result<>'ungraded' or not exists(select 1 from public.island_study_runs where id=r and cursor=2 and total=15) then raise exception 'legacy resume failed';end if;
 begin
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer)
  values(gen_random_uuid(),r,1,'island.greet.repeat.hello','continue');
  raise exception 'replay accepted';
 exception when invalid_parameter_value then null;end;
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.island_study_runs where id=r) or exists(select 1 from public.island_study_receipts where run_id=r) then raise exception 'cross-account read';end if;
 begin
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),r,2,'island.greet.discover.morning','continue');
  raise exception 'cross-account receipt accepted';
 exception when insufficient_privilege then null;end;
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode,content_revision) values('d1000000-0000-4000-8000-000000000002','island.greet','practice','greet-core-candidate-1');
  raise exception 'client revision injection accepted';
 exception when insufficient_privilege then null;end;
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode) values('d1000000-0000-4000-8000-000000000002','island.greet','transfer');
  raise exception 'transfer before practice accepted';
 exception when insufficient_privilege then null;end;
 insert into public.island_study_runs(adventure_id,phase_id,mode)
 values('d1000000-0000-4000-8000-000000000002','island.greet','practice') returning id into new_run;
 if not exists(select 1 from public.island_study_runs where id=new_run and cursor=0 and total=15 and content_revision='legacy-0.1.0') then raise exception 'disabled candidate selected';end if;
end $$;
reset role;
