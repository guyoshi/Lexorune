-- Create an interrupted legacy run through the actual start/grade triggers.
set role authenticated;
do $$
declare r uuid;v_result text;
begin
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy)
 values('d1000000-0000-4000-8000-000000000001','island.greet','practice','fixed-v1') returning id into r;
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer)
 values(gen_random_uuid(),r,0,'island.greet.discover.hello','continue') returning result into v_result;
 if v_result<>'ungraded' then raise exception 'legacy discovery graded';end if;
end $$;
reset role;
-- Synthetic existing approval represents an already approved learner, not a new competence.
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version,transfer_at,retained_at)
values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.greet','en-GB','0.1.0',now()-interval '3 days',now()-interval '2 days');
create table public.fixture_legacy_snapshot as select * from public.island_study_runs;
create table public.fixture_approval_snapshot as select * from public.locale_phase_approvals;
create table public.fixture_receipt_snapshot as select * from public.island_study_receipts;
