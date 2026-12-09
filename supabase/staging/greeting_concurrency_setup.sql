-- Only the isolated PostgreSQL service, after the rollback fixture and the disabled package.
begin;
do $$ begin
 if current_database()<>'lexorune_greeting_fixture' or current_setting('lexorune.disposable_fixture',true) is distinct from 'greeting-concurrency' then raise exception 'disposable concurrency fixture required';end if;
 if exists(select 1 from lexorune_private.greeting_candidate_enrollment) then raise exception 'package unexpectedly enrolled users';end if;
end $$;
insert into public.adventures values('d5000000-0000-4000-8000-000000000001','d6000000-0000-4000-8000-000000000001','en-US');
insert into lexorune_private.greeting_candidate_enrollment values('d5000000-0000-4000-8000-000000000001');
update lexorune_private.phase_content_revisions set enabled=true where content_revision='greet-core-candidate-1' and target_locale='en-US';
set local role authenticated;
select set_config('request.jwt.claim.sub','d6000000-0000-4000-8000-000000000001',true);
select public.lexorune_start_greeting_v1('d5000000-0000-4000-8000-000000000001','en-US','practice','greeting-revision-v1');
reset role;
commit;
