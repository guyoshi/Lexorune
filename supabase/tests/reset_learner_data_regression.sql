begin;
insert into auth.users(id,email) values ('b9000000-0000-4000-8000-000000000001','reset-one@example.invalid'),('b9000000-0000-4000-8000-000000000002','reset-two@example.invalid');
insert into public.profiles(user_id,display_name) values ('b9000000-0000-4000-8000-000000000001','Reset one'),('b9000000-0000-4000-8000-000000000002','Reset two');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b9000000-0000-4000-8000-000000000011','b9000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15),('b9000000-0000-4000-8000-000000000012','b9000000-0000-4000-8000-000000000001','es','es-ES','pt-BR','travel','beginner',15),('b9000000-0000-4000-8000-000000000021','b9000000-0000-4000-8000-000000000002','en','en-GB','pt-BR','travel','beginner',15);
insert into public.github_exchange_connections(user_id,repository) values ('b9000000-0000-4000-8000-000000000001','synthetic/reset-one'),('b9000000-0000-4000-8000-000000000002','synthetic/reset-two');
insert into public.drive_exchange_connections(user_id,generation) values ('b9000000-0000-4000-8000-000000000001',gen_random_uuid()),('b9000000-0000-4000-8000-000000000002',gen_random_uuid());
set local role authenticated;
do $$ declare a uuid:='b9000000-0000-4000-8000-000000000011'; d date:=current_date; n bigint:=floor(extract(epoch from now())/5)::bigint; removed uuid[]; begin
 perform set_config('request.jwt.claim.sub','b9000000-0000-4000-8000-000000000001',true);
 perform public.lexorune_merge_daily(a,'en-GB',d,array[n],'done',true,false,false);
 perform public.lexorune_write_sync_document(a,'en-GB','lexo:pt-BR',0,'{"lines":[]}');
 begin perform public.lexorune_reset_my_data('WRONG');raise exception 'invalid confirmation accepted';exception when insufficient_privilege then null;end;
 if not exists(select 1 from public.adventures where id=a) then raise exception 'premature deletion';end if;
 removed:=public.lexorune_reset_my_data('RESET_LEXORUNE');
 if cardinality(removed)<>2 or not (a=any(removed)) then raise exception 'incorrect reset scope';end if;
 if cardinality(public.lexorune_reset_my_data('RESET_LEXORUNE'))<>0 then raise exception 'not idempotent';end if;
end $$;
reset role;
do $$ begin
 if exists(select 1 from public.profiles where user_id='b9000000-0000-4000-8000-000000000001') or exists(select 1 from public.adventures where user_id='b9000000-0000-4000-8000-000000000001') or exists(select 1 from public.daily_journey_sync where user_id='b9000000-0000-4000-8000-000000000001') or exists(select 1 from public.learner_sync_documents where user_id='b9000000-0000-4000-8000-000000000001') or exists(select 1 from public.github_exchange_connections where user_id='b9000000-0000-4000-8000-000000000001') or exists(select 1 from public.drive_exchange_connections where user_id='b9000000-0000-4000-8000-000000000001') then raise exception 'learner data remains';end if;
 if not exists(select 1 from auth.users where id='b9000000-0000-4000-8000-000000000001') or not exists(select 1 from public.profiles where user_id='b9000000-0000-4000-8000-000000000002') or not exists(select 1 from public.adventures where user_id='b9000000-0000-4000-8000-000000000002') or not exists(select 1 from public.github_exchange_connections where user_id='b9000000-0000-4000-8000-000000000002') then raise exception 'auth or other learner affected';end if;
 if has_function_privilege('anon','public.lexorune_reset_my_data(text)','execute') then raise exception 'anon has reset access';end if;
end $$;
select 'reset scope, cascade, confirmation, idempotency and authentication preserved' as verification;
rollback;