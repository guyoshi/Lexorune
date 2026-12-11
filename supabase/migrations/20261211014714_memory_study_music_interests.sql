begin;
alter table public.learner_personal_memory
 drop constraint learner_personal_memory_interest_check,
 drop constraint learner_personal_memory_check;
alter table public.learner_personal_memory
 add constraint learner_personal_memory_interest_check check(interest in ('games','films','travel','nature','food','sport','reading','study','music')),
 add constraint learner_personal_memory_check check(interest_detail is null or (interest is not null and case interest
 when 'games' then interest_detail in ('fantasy','adventure','strategy')
 when 'films' then interest_detail in ('fantasy','adventure')
 when 'travel' then interest_detail in ('cities','parks','local_food')
 when 'nature' then interest_detail='parks'
 when 'food' then interest_detail='local_food'
 when 'sport' then interest_detail='team_sport'
 when 'reading' then interest_detail in ('fantasy','stories')
 when 'study' then interest_detail in ('languages','technology','art')
 when 'music' then interest_detail in ('instruments','singing')
 else false end));
commit;