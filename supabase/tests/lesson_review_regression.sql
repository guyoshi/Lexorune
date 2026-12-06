-- Synthetic regression; all fixture writes are rolled back.
begin;
insert into auth.users(id,email) values ('b4000000-0000-4000-8000-000000000001','review-fixture-1@example.invalid'),('b4000000-0000-4000-8000-000000000002','review-fixture-2@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b4000000-0000-4000-8000-000000000011','b4000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15),('b4000000-0000-4000-8000-000000000012','b4000000-0000-4000-8000-000000000002','es','es-ES','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare u1 uuid:='b4000000-0000-4000-8000-000000000001';u2 uuid:='b4000000-0000-4000-8000-000000000002';ad uuid:='b4000000-0000-4000-8000-000000000011';req uuid;run uuid;slots jsonb;rid uuid:=gen_random_uuid();
begin
 perform set_config('request.jwt.claim.sub',u1::text,true);
 insert into public.world_pack_requests(adventure_id,world_id) values(ad,'island') returning id into req;
 select jsonb_object_agg(phase_id,jsonb_build_object('context','travel','phrase',phrase_options->>0)) into slots from public.curriculum_locale_phases where target_locale='en-GB';
 insert into public.world_teaching_packs(request_id,slots) values(req,slots);
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,'island.greet','practice','adaptive-v1') returning id into run;
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,0,'island.greet.recall.hello','Hello');
 if (select count(*) from public.lexorune_lesson_review_history(ad,'en-GB','0.1.0'))<>1 then raise exception 'missing owner receipt';end if;
 if exists(select 1 from public.lexorune_lesson_review_history(ad,'en-US','0.1.0')) then raise exception 'wrong locale history';end if;
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result) values(rid,ad,'en-GB','0.1.0','hello','writing','incorrect');
 if (select count(*) from public.lesson_review_attempts where id=rid)<>1 then raise exception 'missing owner attempt';end if;
 begin
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result) values(gen_random_uuid(),ad,'en-US','0.1.0','hello','writing','correct');
 raise exception 'wrong locale accepted';exception when insufficient_privilege then null;end;
 begin
 update public.lesson_review_attempts set result='correct' where id=rid;
 raise exception 'mutable attempt';exception when insufficient_privilege then null;end;
 if exists(select 1 from public.locale_phase_approvals where adventure_id=ad) then raise exception 'review unlocked phase';end if;
 perform set_config('request.jwt.claim.sub',u2::text,true);
 if exists(select 1 from public.lexorune_lesson_review_history(ad,'en-GB','0.1.0')) or exists(select 1 from public.lesson_review_attempts where id=rid) then raise exception 'foreign evidence leaked';end if;
 begin
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result) values(gen_random_uuid(),ad,'en-GB','0.1.0','hello','writing','correct');
 raise exception 'foreign write accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'Owner read/write, locale isolation, foreign denial, append-only and no unlock passed' as verification;
rollback;
