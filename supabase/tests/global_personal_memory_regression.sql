begin;
insert into auth.users(id,email) values ('b6200000-0000-4000-8000-000000000001','global-memory-a@example.invalid'),('b6200000-0000-4000-8000-000000000002','global-memory-b@example.invalid'),('b6200000-0000-4000-8000-000000000003','global-memory-c@example.invalid');
insert into public.profiles(user_id,birth_date) values ('b6200000-0000-4000-8000-000000000001','1990-01-01'),('b6200000-0000-4000-8000-000000000002','1990-01-01'),('b6200000-0000-4000-8000-000000000003','2020-01-01');
set local role authenticated;
do $$
declare a uuid:='b6200000-0000-4000-8000-000000000001'; b uuid:='b6200000-0000-4000-8000-000000000002'; c uuid:='b6200000-0000-4000-8000-000000000003';
begin
 perform set_config('request.jwt.claim.sub',a::text,true);
 begin
  insert into public.learner_personal_memory(user_id,personal_memory) values(a,'{"dreams":"visit Japan"}');
  raise exception 'memory without consent accepted';
 exception when check_violation then null;end;
 insert into public.learner_personal_memory(user_id,personalisation_consent,memory_questions_enabled,interest,personal_memory) values(a,true,true,'travel','{"dreams":"visit Japan"}');
 if not exists(select 1 from public.learner_personal_memory where user_id=a and personalisation_consent_at is not null and revision=1) then raise exception 'consent stamp failed';end if;
 begin
  update public.learner_personal_memory set personal_memory='{"unexpected":"x"}' where user_id=a;
  raise exception 'unexpected key accepted';
 exception when check_violation then null;end;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if exists(select 1 from public.learner_personal_memory where user_id=a) then raise exception 'foreign read';end if;
 update public.learner_personal_memory set interest='games' where user_id=a;
 if found then raise exception 'foreign write';end if;
 perform set_config('request.jwt.claim.sub',c::text,true);
 begin
  insert into public.learner_personal_memory(user_id,personalisation_consent) values(c,true);
  raise exception 'minor opt-in accepted';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 update public.learner_personal_memory set personalisation_consent=false,memory_questions_enabled=false,interest=null,personal_memory='{}' where user_id=a and revision=1;
 if not found then raise exception 'revoke failed';end if;
 if not exists(select 1 from public.learner_personal_memory where user_id=a and not personalisation_consent and personalisation_consent_at is null and revision=2 and personal_memory='{}') then raise exception 'revoke retained memory';end if;
 update public.learner_personal_memory set personalisation_consent=true where user_id=a and revision=1;
 if found then raise exception 'stale revision write';end if;
end $$;
reset role;
delete from public.profiles where user_id='b6200000-0000-4000-8000-000000000001';
do $$ begin if exists(select 1 from public.learner_personal_memory where user_id='b6200000-0000-4000-8000-000000000001') then raise exception 'profile reset did not cascade';end if;end $$;
rollback;