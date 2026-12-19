begin;
do $$ begin
 if lexorune_private.matches_minor_spelling('thank yo','thank you','en') or lexorune_private.matches_minor_spelling('thank','thank you','en') or lexorune_private.matches_minor_spelling('thank no','thank you','en') then raise exception 'thank you typo classification regression';end if;
 if not lexorune_private.matches_minor_spelling('holá muchas gracias','hola muchas gracias','es') then raise exception 'curated span not accepted';end if;
 if not lexorune_private.matches_minor_spelling('helo thankyou','hello thank you','en') then raise exception 'two curated spans not accepted';end if;
 if lexorune_private.matches_minor_spelling('holá no gracias','hola gracias','es') or lexorune_private.matches_minor_spelling('si','sí','es') or lexorune_private.matches_minor_spelling('ano','año','es') then raise exception 'semantic change accepted as spelling';end if;
 -- I-104 (19/12/2026): server spelling layer mirrors gradeWritten in src/lib/written-answer.ts.
 if lexorune_private.matches_minor_spelling('HOLA','hola','es') or lexorune_private.matches_minor_spelling('  hola! ','hola','es') then raise exception 'surface difference labelled spelling';end if;
 if not lexorune_private.matches_minor_spelling('mas despacio por favor','más despacio por favor','es') then raise exception 'safe accent fold not accepted';end if;
 if not lexorune_private.matches_minor_spelling('um momento por favor','un momento por favor','es') or not lexorune_private.matches_minor_spelling('que tal','qué tal','es') or not lexorune_private.matches_minor_spelling('donde esta el mapa','dónde está el mapa','es') then raise exception 'reviewed pair missing on server';end if;
 if not lexorune_private.matches_minor_spelling('i need watter','i need water','en') or not lexorune_private.matches_minor_spelling('i need watre','i need water','en') or not lexorune_private.matches_minor_spelling('más despaio por favor','más despacio por favor','es') then raise exception 'one tolerated typo not accepted';end if;
 if lexorune_private.matches_minor_spelling('i need wattter','i need water','en') or lexorune_private.matches_minor_spelling('el','él','es') or lexorune_private.matches_minor_spelling('él','el','es') or lexorune_private.matches_minor_spelling('tu','tú','es') or lexorune_private.matches_minor_spelling('mi','mí','es') then raise exception 'protected or double typo accepted as spelling';end if;
 if not exists(select 1 from lexorune_private.grade_written('  UN MOMENTO，POR FAVOR。','["un momento por favor"]','es',false) where result='correct' and feedback_note is null) then raise exception 'surface form not clean correct';end if;
 if not exists(select 1 from lexorune_private.grade_written('Um momento por favor','["un momento por favor"]','es',false) where result='correct' and feedback_note='spelling' and corrected_form='un momento por favor') then raise exception 'spelling match not correct with note';end if;
 if not exists(select 1 from lexorune_private.grade_written('I need watter','["i need water"]','en',false) where result='correct' and feedback_note='spelling') then raise exception 'typo not correct with note';end if;
 if not exists(select 1 from lexorune_private.grade_written('Mas despacio por favor','["más despacio por favor"]','es',true) where result='incorrect' and feedback_note is null) then raise exception 'strict mode accepted spelling layer';end if;
 if not exists(select 1 from lexorune_private.grade_written('si','["sí"]','es',false) where result='incorrect') then raise exception 'protected pair accepted';end if;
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
select 'Written policy I-104 (surface, pairs, fold, typo, protected, strict), persisted review note, modality and RLS isolation passed' verification;
rollback;