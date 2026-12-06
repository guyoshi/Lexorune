begin;
insert into auth.users(id,email) values ('b5000000-0000-4000-8000-000000000001','memory-fixture-1@example.invalid'),('b5000000-0000-4000-8000-000000000002','memory-fixture-2@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b5000000-0000-4000-8000-000000000011','b5000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare ad uuid:='b5000000-0000-4000-8000-000000000011';
begin
 perform set_config('request.jwt.claim.sub','b5000000-0000-4000-8000-000000000001',true);
 insert into public.ai_exchange_preferences(adventure_id,interest,interest_detail,share_interest,interest_question_state) values(ad,'games','fantasy',true,'complete');
 insert into public.ai_exchange_preferences(adventure_id,transport,github_repository) values(ad,'github','fixture/lexorune-missions') on conflict(adventure_id) do update set transport=excluded.transport,github_repository=excluded.github_repository;
 if not exists(select 1 from public.ai_exchange_preferences where adventure_id=ad and github_repository='fixture/lexorune-missions' and interest='games' and share_interest and interest_question_state='complete') then raise exception 'preference update overwrote memory';end if;
 begin update public.ai_exchange_preferences set github_repository='guyoshi/lexorune' where adventure_id=ad;raise exception 'app repository allowed';exception when check_violation then null;end;
 begin update public.ai_exchange_preferences set github_repository='https://token@github.com/owner/repo' where adventure_id=ad;raise exception 'credentials allowed';exception when check_violation then null;end;
 update public.ai_exchange_preferences set interest=null,interest_detail=null,share_interest=false,interest_question_state='skipped',memory_questions_enabled=false where adventure_id=ad;
 if not exists(select 1 from public.ai_exchange_preferences where adventure_id=ad and github_repository='fixture/lexorune-missions' and not memory_questions_enabled and interest is null) then raise exception 'memory deletion damaged repo';end if;
 perform set_config('request.jwt.claim.sub','b5000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.ai_exchange_preferences where adventure_id=ad) then raise exception 'foreign preferences exposed';end if;
 update public.ai_exchange_preferences set github_repository='fixture/foreign' where adventure_id=ad;
 if found then raise exception 'foreign update allowed';end if;
end $$;
reset role;
select 'Repository validation, memory deletion, preservation and owner isolation passed' as verification;
rollback;