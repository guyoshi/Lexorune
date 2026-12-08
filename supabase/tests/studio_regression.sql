begin;
insert into auth.users(id,email) values ('b9000000-0000-4000-8000-000000000001','studio-one@example.invalid'),('b9000000-0000-4000-8000-000000000002','studio-two@example.invalid');
set local role service_role;
insert into public.studio_validation(admin_id,build_id,test_key,device,variant,status,note) values ('b9000000-0000-4000-8000-000000000001','synthetic','audio','desktop','en-GB','passed','synthetic');
do $$ begin
 if jsonb_typeof(public.studio_metrics('b9000000-0000-4000-8000-000000000001')) is distinct from 'object' then raise exception 'missing metrics';end if;
 if not exists(select 1 from public.studio_validation where build_id='synthetic') then raise exception 'admin evidence absent';end if;
end $$;
reset role;
set local role authenticated;
do $$ begin
 perform set_config('request.jwt.claim.sub','b9000000-0000-4000-8000-000000000001',true);
 insert into public.release_notice_seen(user_id,version) values ('b9000000-0000-4000-8000-000000000001','0.2.0');
 if not exists(select 1 from public.release_notice_seen where version='0.2.0') then raise exception 'own notice absent';end if;
 begin perform public.studio_metrics('b9000000-0000-4000-8000-000000000001');raise exception 'ordinary metrics access';exception when insufficient_privilege then null;end;
 begin perform 1 from public.studio_validation;raise exception 'ordinary validation access';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','b9000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.release_notice_seen where user_id='b9000000-0000-4000-8000-000000000001') then raise exception 'foreign release read';end if;
 begin insert into public.release_notice_seen(user_id,version) values ('b9000000-0000-4000-8000-000000000001','0.2.1');raise exception 'foreign release write';exception when insufficient_privilege then null;end;
 insert into public.release_notice_seen(user_id,version) values ('b9000000-0000-4000-8000-000000000002','0.2.0');
end $$;
reset role;
select 'Studio service-only metrics and validation; per-account release isolation passed' verification;
rollback;