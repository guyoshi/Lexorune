-- Transactional synthetic regression. Never keep fixture accounts or answers.
begin;
insert into auth.users(id,email) values ('b3000000-0000-4000-8000-000000000001','locale-regression-0@example.invalid'),('b3000000-0000-4000-8000-000000000002','locale-regression-1@example.invalid'),('b3000000-0000-4000-8000-000000000003','locale-regression-2@example.invalid'),('b3000000-0000-4000-8000-000000000004','locale-regression-3@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b3000000-0000-4000-8000-000000000011','b3000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15),('b3000000-0000-4000-8000-000000000012','b3000000-0000-4000-8000-000000000002','en','en-US','pt-BR','travel','beginner',15),('b3000000-0000-4000-8000-000000000013','b3000000-0000-4000-8000-000000000003','es','es-ES','pt-BR','travel','beginner',15),('b3000000-0000-4000-8000-000000000014','b3000000-0000-4000-8000-000000000004','es','es-MX','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare u uuid;ad uuid;loc text;req uuid;run uuid;slots jsonb;v_result text;v_note text;v_form text;v_total integer;chunks text[]:=array['hello','morning','bye']; vals text[]; modes text[]; k integer;
begin
 for i in 1..4 loop
 u:=('b3000000-0000-4000-8000-00000000000'||i)::uuid;ad:=('b3000000-0000-4000-8000-00000000001'||i)::uuid;loc:=(array['en-GB','en-US','es-ES','es-MX'])[i];
 vals:=case when i<=2 then array['helo','Good morning','Goodbye'] else array['holá','Buenos dias','Adiós'] end;
 perform set_config('request.jwt.claim.sub',u::text,true);
 insert into public.world_pack_requests(adventure_id,world_id) values(ad,'island') returning id into req;
 select jsonb_object_agg(phase_id,jsonb_build_object('context','travel','phrase',phrase_options->>0)) into slots from public.curriculum_locale_phases where target_locale=loc;
 insert into public.world_teaching_packs(request_id,slots) values(req,slots);
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,'island.greet','practice','adaptive-v1') returning id,total into run,v_total;
 if v_total<>15 then raise exception 'expected diagnostic plus full bank';end if;
 begin update public.island_study_runs set activity_order=array[0] where id=run;raise exception 'forged order';exception when insufficient_privilege then null;end;
 begin insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,0,'island.greet.discover.hello','continue');raise exception 'out of order';exception when invalid_parameter_value then null;end;
 for j in 1..3 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,j-1,'island.greet.recall.'||chunks[j],vals[j]) returning result,feedback_note,corrected_form into v_result,v_note,v_form;
 if v_result<>'correct' or (i>2 and j<3 and v_note is distinct from 'spelling') or (i>2 and j=1 and v_form is distinct from 'hola') or (i<=2 and j=1 and (v_note is distinct from 'spelling' or v_form is distinct from 'hello')) or (i<=2 and j>1 and v_note is not null) then raise exception 'wrong diagnostic result %',loc;end if;
 if (select total from public.island_study_runs where id=run)<>15-3*j then raise exception 'skip count % %',loc,j;end if;
 end loop;
 if exists(select 1 from public.locale_phase_approvals where adventure_id=ad) then raise exception 'diagnosis approved phase';end if;
 for j in 1..3 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,j+2,'island.greet.listen.'||chunks[j],chunks[j]);
 end loop;
 if not exists(select 1 from public.island_study_runs where id=run and cursor=6 and completed_at is not null) then raise exception 'practice not complete';end if;
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,'island.greet','transfer','adaptive-v1') returning id into run;
 for j in 1..3 loop
 k:=4-j;insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,j-1,'island.greet.transfer.'||chunks[k],vals[k]);
 end loop;
 if not exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id='island.greet') then raise exception 'transfer not approved';end if;
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,'island.greet','practice','adaptive-v1') returning id into run;
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,0,'island.greet.recall.hello',vals[3]) returning result,feedback_note into v_result,v_note;
 if v_result<>'incorrect' or v_note is not null or (select total from public.island_study_runs where id=run)<>15 then raise exception 'incorrect diagnostic skipped';end if;
 for j in 2..3 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,j-1,'island.greet.recall.'||chunks[j],vals[j]);
 end loop;
 if (select total from public.island_study_runs where id=run)<>9 then raise exception 'targeted remediation count';end if;
 modes:=array['repeat','choose','recall'];
 for j in 1..3 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,j+2,'island.greet.'||modes[j]||'.hello',(array['skip','hello',vals[1]])[j]);
 end loop;
 for j in 1..3 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,j+5,'island.greet.listen.'||chunks[j],chunks[j]);
 end loop;
 if not exists(select 1 from public.island_study_runs where id=run and cursor=9 and completed_at is not null) then raise exception 'remediation not complete';end if;
 perform set_config('request.jwt.claim.sub',case when i=1 then 'b3000000-0000-4000-8000-000000000002' else 'b3000000-0000-4000-8000-000000000001' end,true);
 if exists(select 1 from public.island_study_runs where id=run) or exists(select 1 from public.island_study_receipts where run_id=run) then raise exception 'foreign evidence visible';end if;
 end loop;
end $$;
reset role;
select 'Adaptive diagnosis, targeted practice, spelling and isolation passed in four locales' as verification;
rollback;