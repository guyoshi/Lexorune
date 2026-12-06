begin;
insert into auth.users(id,email) values ('b7000000-0000-4000-8000-000000000001','drive-fixture-1@example.invalid'),('b7000000-0000-4000-8000-000000000002','drive-fixture-2@example.invalid');
insert into public.drive_exchange_connections(user_id,generation,state_hash,verifier,state_expires_at) values('b7000000-0000-4000-8000-000000000001','b7000000-0000-4000-8000-000000000011',repeat('a',43),repeat('b',43),now()+interval '10 minutes');
do $$begin
 if has_table_privilege('authenticated','public.drive_exchange_connections','select') or has_table_privilege('authenticated','public.drive_exchange_connections','insert') or has_table_privilege('authenticated','public.drive_exchange_connections','update') or has_table_privilege('authenticated','public.drive_exchange_connections','delete') or has_table_privilege('anon','public.drive_exchange_connections','select') then raise exception 'credential table privilege leak';end if;
 if not has_table_privilege('service_role','public.drive_exchange_connections','update') then raise exception 'server access missing';end if;
 begin update public.drive_exchange_connections set verified_at=now() where user_id='b7000000-0000-4000-8000-000000000001';raise exception 'false verified';exception when check_violation then null;end;
end $$;
set local role authenticated;
do $$begin
 perform set_config('request.jwt.claim.sub','b7000000-0000-4000-8000-000000000001',true);
 begin perform count(*) from public.drive_exchange_connections;raise exception 'owner credentials visible';exception when insufficient_privilege then null;end;
 begin update public.drive_exchange_connections set state_hash=null where user_id='b7000000-0000-4000-8000-000000000001';raise exception 'owner credentials mutable';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','b7000000-0000-4000-8000-000000000002',true);
 begin perform count(*) from public.drive_exchange_connections;raise exception 'foreign credentials visible';exception when insufficient_privilege then null;end;
end $$;
reset role;
do $$declare n integer;begin
 update public.drive_exchange_connections set state_hash=null,verifier=null,state_expires_at=null where state_hash=repeat('a',43) and state_expires_at>now();get diagnostics n=row_count;if n<>1 then raise exception 'state not consumed';end if;
 update public.drive_exchange_connections set state_hash=null,verifier=null,state_expires_at=null where state_hash=repeat('a',43) and state_expires_at>now();get diagnostics n=row_count;if n<>0 then raise exception 'state replay';end if;
end $$;
select 'Credential grants, owner and foreign denial, state consistency and one-use consumption passed' as verification;
rollback;