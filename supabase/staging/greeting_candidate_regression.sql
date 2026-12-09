-- Called only inside the disposable rollback experiment, after legacy regression.
-- Create independent adventures for all locales and enroll only selected synthetic users.
insert into public.adventures values
 ('d3000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','en-GB'),
 ('d3000000-0000-4000-8000-000000000002','d4000000-0000-4000-8000-000000000002','en-US'),
 ('d3000000-0000-4000-8000-000000000003','d4000000-0000-4000-8000-000000000003','es-ES'),
 ('d3000000-0000-4000-8000-000000000004','d4000000-0000-4000-8000-000000000004','es-MX');
insert into lexorune_private.greeting_candidate_enrollment select id from public.adventures where id::text like 'd300%';
-- Deliberately give one learner a previous approval, which must not confer revision evidence.
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version,transfer_at,retained_at)
values('d3000000-0000-4000-8000-000000000001','d4000000-0000-4000-8000-000000000001','island.greet','en-GB','0.1.0',now()-interval '4 days',now()-interval '3 days');
create temporary table candidate_prior_approval as select * from public.locale_phase_approvals where adventure_id='d3000000-0000-4000-8000-000000000001';
do $$
begin
 if has_table_privilege('authenticated','lexorune_private.phase_revision_evidence','SELECT') or has_table_privilege('authenticated','lexorune_private.greeting_candidate_enrollment','INSERT') then raise exception 'private revision data exposed';end if;
end $$;
-- Enrollment alone is not activation: candidate remains disabled.
set local role authenticated;
do $$
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000001',true);
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode) values('d3000000-0000-4000-8000-000000000001','island.greet','transfer');
  raise exception 'disabled candidate bypassed legacy practice';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
update lexorune_private.phase_content_revisions set enabled=true where content_revision='greet-core-candidate-1';
-- Privileged fixture orchestrates synthetic answers; actual receipt writes use authenticated role.
-- No answer-key access is given to authenticated.
do $$
declare a record; k record; r uuid; v_total integer; v_cursor integer; v_result text; v_answer text; v_expected integer; mode_name text; bad_run uuid; other_id uuid;
begin
 for a in select * from public.adventures where id::text like 'd300%' order by id loop
  perform set_config('request.jwt.claim.sub',a.user_id::text,true);
  execute 'set local role authenticated';
  begin
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet','transfer');
   raise exception 'candidate transfer without revision practice';
  exception when insufficient_privilege then null;end;
  begin
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet','retention');
   raise exception 'old approval credited as revision transfer';
  exception when insufficient_privilege then null;end;
  insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(a.id,'island.greet','practice','adaptive-v1') returning id,total into r,v_total;
  v_expected:=case when a.target_locale like 'en-%' then 35 else 30 end;
  if v_total<>v_expected or not exists(select 1 from public.island_study_runs where id=r and content_revision='greet-core-candidate-1' and activity_policy='fixed-v1' and activity_order is null) then raise exception 'bad revision selection';end if;
  begin
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet','practice');
   raise exception 'duplicate open run';
  exception when unique_violation then null;end;
  begin
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),r,0,'island.greet.discover.hello','continue');
   raise exception 'legacy step accepted';
  exception when invalid_parameter_value then null;end;
  execute 'reset role';
  for k in select * from lexorune_private.phase_revision_keys where target_locale=a.target_locale and mode='practice' order by ordinal loop
   v_answer:=k.answers->>0;
   execute 'set local role authenticated';
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),r,k.ordinal,k.step_id,v_answer) returning result into v_result;
   if v_result<>(case when k.kind in ('discover','repeat') then 'ungraded' else 'correct' end) then raise exception 'candidate practice grade mismatch';end if;
   if k.ordinal=0 then
    begin
     insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),r,k.ordinal,k.step_id,v_answer);
     raise exception 'candidate replay accepted';
    exception when invalid_parameter_value then null;end;
   end if;
   execute 'reset role';
  end loop;
  if exists(select 1 from lexorune_private.phase_revision_evidence where adventure_id=a.id) then raise exception 'practice created transfer evidence';end if;
  -- A failed transfer must not create evidence, even after practice.
  execute 'set local role authenticated';
  insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet','transfer') returning id into bad_run;
  execute 'reset role';
  for k in select * from lexorune_private.phase_revision_keys where target_locale=a.target_locale and mode='transfer' order by ordinal loop
   v_answer:=case when k.ordinal=0 then 'incorrect fixture answer' else k.answers->>0 end;
   execute 'set local role authenticated';
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),bad_run,k.ordinal,k.step_id,v_answer);
   execute 'reset role';
  end loop;
  if exists(select 1 from lexorune_private.phase_revision_evidence where adventure_id=a.id) then raise exception 'failed transfer created evidence';end if;
  for mode_name in select unnest(array['transfer','retention']) loop
   execute 'set local role authenticated';
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet',mode_name) returning id into r;
   execute 'reset role';
   for k in select * from lexorune_private.phase_revision_keys where target_locale=a.target_locale and mode=mode_name order by ordinal loop
    v_answer:=k.answers->>0;
    execute 'set local role authenticated';
    insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),r,k.ordinal,k.step_id,v_answer) returning result into v_result;
    if v_result<>'correct' then raise exception 'candidate assessment grade mismatch';end if;
    execute 'reset role';
   end loop;
   if mode_name='transfer' then
    if not exists(select 1 from lexorune_private.phase_revision_evidence where adventure_id=a.id and transfer_run_id=r and retained_at is null) then raise exception 'missing new transfer evidence';end if;
    execute 'set local role authenticated';
    begin
     insert into public.island_study_runs(adventure_id,phase_id,mode) values(a.id,'island.greet','retention');
     raise exception 'retention accepted before 24h';
    exception when insufficient_privilege then null;end;
    execute 'reset role';
    -- Simulate elapsed time only in disposable fixture; not proof of actual elapsed day.
    update lexorune_private.phase_revision_evidence set transfer_at=now()-interval '24 hours' where adventure_id=a.id;
   else
    if not exists(select 1 from lexorune_private.phase_revision_evidence where adventure_id=a.id and retention_run_id=r and retained_at is not null) then raise exception 'missing retention evidence';end if;
   end if;
  end loop;
 end loop;
 if exists(select * from candidate_prior_approval except select * from public.locale_phase_approvals) then raise exception 'legacy approval overwritten';end if;
 if (select count(*) from lexorune_private.phase_revision_evidence where retained_at is not null)<>4 then raise exception 'four retained revisions required';end if;
end $$;
-- Restore disabled state before rolling back everything.
update lexorune_private.phase_content_revisions set enabled=false where content_revision='greet-core-candidate-1';

-- Disable new candidate starts while preserving revision history.
do $$
begin
 if exists(select 1 from lexorune_private.phase_revision_evidence where adventure_id='d3000000-0000-4000-8000-000000000001' and granted_route_access) then raise exception 'old route approval attributed to candidate';end if;
 if (select count(*) from lexorune_private.phase_revision_evidence where granted_route_access)<>3 then raise exception 'new route unlock provenance missing';end if;
end $$;
set local role authenticated;
do $$
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode) values('d3000000-0000-4000-8000-000000000002','island.greet','transfer');
  raise exception 'candidate practice counted as legacy practice';
 exception when insufficient_privilege then null;end;
 -- The candidate route approval is too recent now; even an aged access grant must not confer legacy retention.
end $$;
reset role;
update public.locale_phase_approvals set transfer_at=now()-interval '2 days' where adventure_id='d3000000-0000-4000-8000-000000000002';
set local role authenticated;
do $$
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 begin
  insert into public.island_study_runs(adventure_id,phase_id,mode) values('d3000000-0000-4000-8000-000000000002','island.greet','retention');
  raise exception 'candidate unlock counted as legacy transfer';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
 -- Resume the legacy run after the new grade trigger has been installed.
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer)
 select gen_random_uuid(),id,2,'island.greet.discover.morning','continue' from public.island_study_runs where adventure_id='d1000000-0000-4000-8000-000000000001' and mode='practice';
 if not exists(select 1 from public.island_study_runs where adventure_id='d1000000-0000-4000-8000-000000000001' and cursor=3 and content_revision='legacy-0.1.0') then raise exception 'legacy run failed with candidate engine installed';end if;
end $$;
reset role;
