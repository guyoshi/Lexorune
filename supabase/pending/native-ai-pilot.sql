-- Isolated internal pilot; no learner access and no content retention.
create table public.lexorune_ai_pilot_usage (
 request_id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 purpose text not null check(purpose in ('question','real_life','create')),
 created_at timestamptz not null default now(),
 reserved_tokens integer not null check(reserved_tokens between 1 and 3500),
 input_tokens integer check(input_tokens>=0),
 output_tokens integer check(output_tokens>=0),
 status text not null default 'reserved' check(status in ('reserved','ok','failed')),
 elapsed_ms integer check(elapsed_ms between 0 and 120000)
);
alter table public.lexorune_ai_pilot_usage enable row level security;
revoke all on public.lexorune_ai_pilot_usage from public,anon,authenticated;
grant select,insert,update on public.lexorune_ai_pilot_usage to service_role;
create index lexorune_ai_pilot_usage_time on public.lexorune_ai_pilot_usage(created_at);
create index lexorune_ai_pilot_usage_user_time on public.lexorune_ai_pilot_usage(user_id,created_at);
-- Serialize all reservations across instances, not just per browser.
create function public.lexorune_ai_pilot_reserve(p_user uuid,p_request uuid,p_purpose text,p_tokens integer)
returns text language plpgsql security invoker set search_path='' as $$
declare v_day timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_tokens is null or p_tokens not between 1 and 3500 or p_purpose is null or p_purpose not in ('question','real_life','create') or p_user is null or p_request is null then return 'invalid';end if;
 perform pg_catalog.pg_advisory_xact_lock(672311029);
 if exists(select 1 from public.lexorune_ai_pilot_usage where request_id=p_request) then return 'duplicate';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where status='reserved' and created_at>now()-interval '90 seconds') then return 'busy';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where user_id=p_user and created_at>now()-interval '3 seconds') then return 'cooldown';end if;
 if (select count(*) from public.lexorune_ai_pilot_usage where user_id=p_user and created_at>=v_day)>=12 then return 'user_limit';end if;
 if (select count(*) from public.lexorune_ai_pilot_usage where created_at>=v_day)>=30 then return 'global_limit';end if;
 if (select coalesce(sum(greatest(reserved_tokens,coalesce(input_tokens,0)+coalesce(output_tokens,0))),0) from public.lexorune_ai_pilot_usage where created_at>=v_day)+p_tokens>20000 then return 'token_limit';end if;
 if (select coalesce(sum(greatest(reserved_tokens,coalesce(input_tokens,0)+coalesce(output_tokens,0))),0) from public.lexorune_ai_pilot_usage where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC')+p_tokens>200000 then return 'month_limit';end if;
 if (select coalesce(sum(greatest(reserved_tokens,coalesce(input_tokens,0)+coalesce(output_tokens,0))),0) from public.lexorune_ai_pilot_usage where created_at>now()-interval '60 seconds')+p_tokens>6500 then return 'minute_limit';end if;
 insert into public.lexorune_ai_pilot_usage(request_id,user_id,purpose,reserved_tokens) values(p_request,p_user,p_purpose,p_tokens);
 return 'reserved';
end;$$;
revoke all on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) to service_role;
