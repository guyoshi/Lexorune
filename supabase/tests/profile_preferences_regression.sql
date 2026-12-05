begin;
insert into auth.users(id,email) values ('b4000000-0000-4000-8000-000000000001','profile-fixture@example.invalid'),('b4000000-0000-4000-8000-000000000002','profile-other@example.invalid');
set local role authenticated;
do $$
declare u uuid:='b4000000-0000-4000-8000-000000000001'; v_created timestamptz;
begin
 perform set_config('request.jwt.claim.sub',u::text,true);
 insert into public.profiles(user_id,display_name,interface_locale,native_language,onboarding_complete) values(u,'Fixture','pt-BR','pt-BR',true) returning created_at into v_created;
 begin update public.profiles set theme='dark',created_at=v_created where user_id=u;raise exception 'immutable column accepted';exception when insufficient_privilege then null;end;
 update public.profiles set interface_locale='en-GB' where user_id=u;
 update public.profiles set theme='dark' where user_id=u;
 update public.profiles set sound_enabled=false where user_id=u;
 if not exists(select 1 from public.profiles where user_id=u and theme='dark' and interface_locale='en-GB' and not sound_enabled and created_at=v_created) then raise exception 'preference update failed';end if;
 perform set_config('request.jwt.claim.sub','b4000000-0000-4000-8000-000000000002',true);
 update public.profiles set theme='light' where user_id=u;
 if found then raise exception 'foreign update accepted';end if;
 perform set_config('request.jwt.claim.sub',u::text,true);
 if not exists(select 1 from public.profiles where user_id=u and theme='dark') then raise exception 'foreign edit occurred';end if;
end $$;
reset role;
select 'Profile metadata rejection reproduced; locale, theme, sound and ownership passed' verification;
rollback;