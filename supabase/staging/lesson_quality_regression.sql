begin;
insert into public.profiles(user_id,birth_date)
select ('e0000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,case when i=7 then current_date-interval '12 years' else current_date-interval '30 years' end from generate_series(1,7) i;
insert into public.island_study_runs(id,user_id,phase_id,target_locale,mode,route_version,activity_policy)
select ('e1000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,user_id,'island.greet','es-ES','practice','0.1.0','adaptive-v1' from public.profiles cross join lateral (select substring(user_id::text from 25)::integer i) a;
do $$declare u uuid:='e0000000-0000-4000-8000-000000000001';begin
 perform set_config('request.jwt.claim.sub',u::text,true);
 set local role authenticated;
 if (public.lexorune_quality_consent_v1(null)->>'available')::boolean then raise exception 'pilot enabled by default';end if;
 begin perform public.lexorune_quality_consent_v1(true);raise exception 'consent accepted while disabled';exception when insufficient_privilege then null;end;
 begin perform public.studio_quality_snapshot(u);raise exception 'learner read admin stats';exception when insufficient_privilege then null;end;
 begin perform 1 from lexorune_quality_private.samples;raise exception 'learner read sample table';exception when insufficient_privilege then null;end;
 insert into public.island_study_receipts(id,run_id,step_id,answer) values(gen_random_uuid(),'e1000000-0000-4000-8000-000000000001','island.greet.recall.morning','Buen día');
 reset role;
 if exists(select 1 from lexorune_quality_private.samples) then raise exception 'captured disabled input';end if;
end$$;
update lexorune_quality_private.config set enabled=true where singleton;
do $$declare u uuid;r uuid;i integer;begin
 for i in 1..7 loop
  u:=('e0000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid;
  r:=('e1000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid;
  perform set_config('request.jwt.claim.sub',u::text,true);
  set local role authenticated;
  if i<=6 then
   if not (public.lexorune_quality_consent_v1(true)->>'consented')::boolean then raise exception 'consent failed';end if;
  else
   begin perform public.lexorune_quality_consent_v1(true);raise exception 'minor consent accepted';exception when insufficient_privilege then null;end;
  end if;
  insert into public.island_study_receipts(id,run_id,step_id,answer) values(gen_random_uuid(),r,'island.greet.recall.morning','Buen día');
  insert into public.island_study_receipts(id,run_id,step_id,answer) values(gen_random_uuid(),r,'island.greet.recall.morning','Buenos dias');
  insert into public.island_study_receipts(id,run_id,step_id,answer) values(gen_random_uuid(),r,'island.greet.recall.morning','name@example.invalid');
  begin insert into public.island_study_receipts(id,run_id,step_id,answer) values(gen_random_uuid(),r,'invalid','Buen día');raise exception 'invalid receipt accepted';exception when insufficient_privilege then null;end;
  reset role;
 end loop;
 if (select count(*) from lexorune_quality_private.samples)<>12 then raise exception 'unexpected sample count';end if;
 if exists(select 1 from public.island_study_receipts where answer is not null) then raise exception 'raw answer retained in original receipts';end if;
 if exists(select 1 from lexorune_quality_private.samples where result='pending' or answer like '%@%' or user_id='e0000000-0000-4000-8000-000000000007') then raise exception 'ineligible sample';end if;
end$$;
do $$declare report jsonb; k text; owner uuid:='e9999999-0000-4000-8000-000000000000';begin
 set local role service_role;
 report:=public.studio_quality_snapshot(owner);
 if jsonb_array_length(report->'samples')<>2 or jsonb_array_length(report->'rows')<>1 then raise exception 'missing aggregate';end if;
 select value->>'key' into k from jsonb_array_elements(report->'samples') where value->>'answer'='buen día';
 if not public.studio_quality_classify(owner,k,'valid') then raise exception 'classification failed';end if;
 reset role;
 if (select count(*) from lexorune_quality_private.samples where decision='valid')<>6 then raise exception 'classification mismatch';end if;
 if exists(select 1 from public.island_study_receipts where result='correct' and feedback_note is null) then raise exception 'grades modified';end if;
end$$;
do $$declare u uuid;begin
 for i in 1..2 loop
  u:=('e0000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid;
  perform set_config('request.jwt.claim.sub',u::text,true);
  set local role authenticated;
  perform public.lexorune_quality_consent_v1(false);
  reset role;
  if exists(select 1 from lexorune_quality_private.samples where user_id=u) then raise exception 'withdrawal failed';end if;
 end loop;
 if jsonb_array_length(public.studio_quality_snapshot('e9999999-0000-4000-8000-000000000000')->'samples')<>0 then raise exception 'small cohort exposed';end if;
end$$;
update lexorune_quality_private.samples set created_at=now()-interval '91 days';
do $$declare n bigint;begin n:=lexorune_quality_private.purge_expired();if n<>8 then raise exception 'purge count %',n;end if;if exists(select 1 from lexorune_quality_private.samples) then raise exception 'purge left rows';end if;end$$;
rollback;
