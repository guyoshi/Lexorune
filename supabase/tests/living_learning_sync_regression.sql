begin;
insert into auth.users(id,email) values ('b8500000-0000-4000-8000-000000000001','journal-one@example.invalid'),('b8500000-0000-4000-8000-000000000002','journal-two@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b8500000-0000-4000-8000-000000000011','b8500000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15);
set local role authenticated;
do $$
declare u uuid:='b8500000-0000-4000-8000-000000000001';a uuid:='b8500000-0000-4000-8000-000000000011';d date:=current_date;n bigint:=floor(extract(epoch from now())/5)::bigint;v public.learner_room_journal;
begin
 perform set_config('request.jwt.claim.sub',u::text,true);
 insert into public.profiles(user_id,display_name,interface_locale,native_language,onboarding_complete) values(u,'Fixture','pt-BR','pt-BR',true);
 update public.profiles set avatar_face='rabbit',avatar_colour='#CFE5F3' where user_id=u;
 if not exists(select 1 from public.profiles where user_id=u and avatar_face='rabbit' and avatar_colour='#CFE5F3') then raise exception 'avatar update failed';end if;
 begin update public.profiles set avatar_face='bad' where user_id=u;raise exception 'invalid face allowed';exception when check_violation then null;end;
 v:=public.lexorune_merge_room_journal(a,'en-GB',d,'games','sound-hunt-en-gb:v1',array[n-2,n-1]);
 v:=public.lexorune_merge_room_journal(a,'en-GB',d,'games','sound-hunt-en-gb:v1',array[n-1,n,n+100000]);
 if cardinality(v.slots)<>3 then raise exception 'union or time bounds failed';end if;
 v:=public.lexorune_merge_room_journal(a,'en-GB',d,'games','sound-hunt-en-gb:v1',array[n-1]);
 if cardinality(v.slots)<>3 then raise exception 'retry regression';end if;
 begin perform public.lexorune_merge_room_journal(a,'es-ES',d,'games','sound-hunt-es-es:v1',array[n]);raise exception 'wrong locale accepted';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','b8500000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.learner_room_journal where adventure_id=a) or exists(select 1 from public.profiles where user_id=u) then raise exception 'foreign rows exposed';end if;
 update public.profiles set avatar_face='dog' where user_id=u;
 if found then raise exception 'foreign avatar edit';end if;
 begin perform public.lexorune_merge_room_journal(a,'en-GB',d,'games','sound-hunt-en-gb:v1',array[n]);raise exception 'foreign journal accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'Avatar whitelist, journal union, locale and account isolation passed' as verification;
rollback;
