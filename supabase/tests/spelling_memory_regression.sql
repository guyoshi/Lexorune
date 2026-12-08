begin;
do $$ begin
 if not lexorune_private.matches_minor_spelling('thank yo','thank you','en') or lexorune_private.matches_minor_spelling('thank','thank you','en') or lexorune_private.matches_minor_spelling('thank no','thank you','en') then raise exception 'thank you typo classification regression';end if;
 if not lexorune_private.matches_minor_spelling('holá muchas gracias','hola muchas gracias','es') then raise exception 'curated span not accepted';end if;
 if not lexorune_private.matches_minor_spelling('helo thankyou','hello thank you','en') then raise exception 'two curated spans not accepted';end if;
 if lexorune_private.matches_minor_spelling('holá no gracias','hola gracias','es') or lexorune_private.matches_minor_spelling('si','sí','es') or lexorune_private.matches_minor_spelling('ano','año','es') then raise exception 'semantic change accepted as spelling';end if;
end $$;
insert into auth.users(id,email) values ('b8100000-0000-4000-8000-000000000001','spelling-memory@example.invalid'),('b8100000-0000-4000-8000-000000000002','spelling-other@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b8100000-0000-4000-8000-000000000011','b8100000-0000-4000-8000-000000000001','es','es-ES','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare a uuid:='b8100000-0000-4000-8000-000000000011'; rec uuid:=gen_random_uuid();
begin
 perform set_config('request.jwt.claim.sub','b8100000-0000-4000-8000-000000000001',true);
 insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,error_kind) values(rec,a,'es-ES','0.1.0','hello','writing','incorrect','spelling');
 if not exists(select 1 from public.lesson_review_attempts where id=rec and error_kind='spelling') then raise exception 'spelling not persisted';end if;
 begin
  insert into public.lesson_review_attempts(id,adventure_id,target_locale,route_version,item_id,modality,result,error_kind) values(gen_random_uuid(),a,'es-ES','0.1.0','hello','recognition','incorrect','spelling');
  raise exception 'recognition labelled spelling';
 exception when check_violation then null;end;
 if exists(select 1 from public.locale_phase_approvals where adventure_id=a) then raise exception 'review unlocked phase';end if;
 perform set_config('request.jwt.claim.sub','b8100000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.lesson_review_attempts where id=rec) then raise exception 'foreign error evidence exposed';end if;
end $$;
reset role;
select 'Curated spelling spans, semantic guards, persisted review note, modality and RLS isolation passed' verification;
rollback;