begin;
insert into auth.users(id,email) values ('b6000000-0000-4000-8000-000000000001','oral-review-1@example.invalid'),('b6000000-0000-4000-8000-000000000002','oral-review-2@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b6000000-0000-4000-8000-000000000011','b6000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare ad uuid:='b6000000-0000-4000-8000-000000000011';rid uuid:=gen_random_uuid();
begin
 perform set_config('request.jwt.claim.sub','b6000000-0000-4000-8000-000000000001',true);
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,elapsed_ms) values(rid,ad,'en-GB','0.1.0','hello','speaking','correct',25000);
 if not exists(select 1 from public.lesson_review_attempts where id=rid and modality='speaking' and elapsed_ms=25000) then raise exception 'missing oral evidence';end if;
 begin
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,elapsed_ms) values(gen_random_uuid(),ad,'en-GB','0.1.0','hello','speaking','correct',999999);
 raise exception 'invalid elapsed time accepted';exception when check_violation then null;end;
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,elapsed_ms,daily_review_day,timing_policy) values(gen_random_uuid(),ad,'en-GB','0.1.0','hello','writing','correct',12000,current_date,'active-v2');
 begin
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,elapsed_ms,daily_review_day,timing_policy) values(gen_random_uuid(),ad,'en-GB','0.1.0','hello','writing','incorrect',12000,current_date,'active-v2');
 raise exception 'duplicate daily review accepted';exception when unique_violation then null;end;
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,elapsed_ms,timing_policy) values(gen_random_uuid(),ad,'en-GB','0.1.0','hello','writing','correct',12000,'active-v2');
 if (select count(*) from public.lesson_review_attempts where adventure_id=ad and timing_policy='active-v2')<>2 then raise exception 'timing or manual repeat failed';end if;
 begin
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,daily_review_day) values(gen_random_uuid(),ad,'en-GB','0.1.0','hello','recognition','correct',current_date+10);
 raise exception 'invalid daily scope accepted';exception when check_violation then null;end;
 if exists(select 1 from public.locale_phase_approvals where adventure_id=ad) then raise exception 'oral review unlocked phase';end if;
 perform set_config('request.jwt.claim.sub','b6000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.lesson_review_attempts where id=rid) then raise exception 'foreign evidence exposed';end if;
end $$;
reset role;
select 'Oral recall, active timing, daily deduplication, manual repeat, no unlock and owner isolation passed' as verification;
rollback;