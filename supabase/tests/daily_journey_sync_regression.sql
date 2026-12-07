begin;
insert into auth.users(id,email) values ('b8000000-0000-4000-8000-000000000001','sync-one@example.invalid'),('b8000000-0000-4000-8000-000000000002','sync-two@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b8000000-0000-4000-8000-000000000011','b8000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare a uuid:='b8000000-0000-4000-8000-000000000011'; d date:=current_date; n bigint:=floor(extract(epoch from now())/5)::bigint; v public.daily_journey_sync; rev bigint;
begin
 perform set_config('request.jwt.claim.sub','b8000000-0000-4000-8000-000000000001',true);
 v:=public.lexorune_merge_daily(a,'en-GB',d,array[n-2,n-1],'skipped',false,false,false);
 v:=public.lexorune_merge_daily(a,'en-GB',d,array[n-1,n],'done',true,false,true);
 if cardinality(v.slots)<>3 or v.review<>'done' or not v.quick_done or not v.welcome_seen then raise exception 'merge failed';end if;
 v:=public.lexorune_merge_daily(a,'en-GB',d,array[n-1],'pending',false,false,false);
 if cardinality(v.slots)<>3 or v.review<>'done' then raise exception 'retry regression';end if;
 if not public.lexorune_claim_daily_celebration(a,'en-GB',d) or public.lexorune_claim_daily_celebration(a,'en-GB',d) then raise exception 'claim not unique';end if;
 rev:=public.lexorune_write_sync_document(a,'en-GB','lexo:pt-BR',0,'{"lines":[]}');
 if rev is distinct from 1 then raise exception 'create failed';end if;
 rev:=public.lexorune_write_sync_document(a,'en-GB','lexo:pt-BR',1,'{"lines":[{"id":"a"}]}');
 if rev is distinct from 2 then raise exception 'write failed';end if;
 if public.lexorune_write_sync_document(a,'en-GB','lexo:pt-BR',1,'{"lines":[]}') is not null then raise exception 'stale overwrite';end if;
 perform set_config('request.jwt.claim.sub','b8000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.daily_journey_sync where adventure_id=a) or exists(select 1 from public.learner_sync_documents where adventure_id=a) then raise exception 'foreign data exposed';end if;
 begin perform public.lexorune_merge_daily(a,'en-GB',d,array[n],'done',true,false,false);raise exception 'foreign merge accepted';exception when insufficient_privilege then null;end;
 if public.lexorune_write_sync_document(a,'en-GB','lexo:pt-BR',2,'{}') is not null then raise exception 'foreign edit accepted';end if;
end $$;
reset role;
select 'Daily union, claim once, CAS conflict and account isolation passed' verification;
rollback;