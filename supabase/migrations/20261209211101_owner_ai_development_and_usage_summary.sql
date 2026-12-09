-- Development-only owner access. No public quota policy or billing activation.
alter table public.lexorune_ai_pilot_usage drop constraint lexorune_ai_pilot_usage_purpose_check;
alter table public.lexorune_ai_pilot_usage add constraint lexorune_ai_pilot_usage_purpose_check check(purpose in ('question','real_life','create','chat','prepare_world'));
alter table public.lexorune_ai_pilot_usage add column provider text not null default 'groq', add column model text not null default 'openai/gpt-oss-20b', add column input_usd_per_million numeric not null default 0.17, add column output_usd_per_million numeric not null default 0.36;
create or replace function public.lexorune_ai_pilot_reserve(p_user uuid,p_request uuid,p_purpose text,p_tokens integer)
returns text language plpgsql security invoker set search_path='' as $$
declare v_day timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_tokens is null or p_tokens not between 1 and 3500 or p_purpose is null or p_purpose not in ('question','real_life','create','chat','prepare_world') or p_user is distinct from '8952017f-b1a7-4bd0-91f2-c6bd83e7299c'::uuid or p_request is null then return 'invalid';end if;
 perform pg_catalog.pg_advisory_xact_lock(672311029);
 if exists(select 1 from public.lexorune_ai_pilot_usage where request_id=p_request) then return 'duplicate';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where status='reserved' and created_at>now()-interval '90 seconds') then return 'busy';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where user_id=p_user and created_at>now()-interval '3 seconds') then return 'cooldown';end if;
 insert into public.lexorune_ai_pilot_usage(request_id,user_id,purpose,reserved_tokens) values(p_request,p_user,p_purpose,p_tokens);
 return 'reserved';
end;$$;
revoke all on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) to service_role;

-- Exact monthly totals, not limited by the REST page size; only service role can read.
create function public.lexorune_ai_pilot_summary() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('monthCalls',count(*),'dailyCalls',count(*) filter(where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'),'monthReserved',coalesce(sum(greatest(reserved_tokens,coalesce(input_tokens,0)+coalesce(output_tokens,0))),0),'dayReserved',coalesce(sum(greatest(reserved_tokens,coalesce(input_tokens,0)+coalesce(output_tokens,0))) filter(where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'),0),'monthInput',coalesce(sum(input_tokens),0),'monthOutput',coalesce(sum(output_tokens),0),'unknownUsage',count(*) filter(where input_tokens is null or output_tokens is null),'estimatedUsd',coalesce(sum((input_tokens*input_usd_per_million+output_tokens*output_usd_per_million)/1000000) filter(where input_tokens is not null and output_tokens is not null),0),'byPurpose',coalesce((select jsonb_agg(to_jsonb(g)) from (select purpose,provider,model,count(*) as calls,count(*) filter(where status='ok') as successful,count(*) filter(where input_tokens is null or output_tokens is null) as unknown,coalesce(sum(input_tokens),0) as input_tokens,coalesce(sum(output_tokens),0) as output_tokens,coalesce(sum((input_tokens*input_usd_per_million+output_tokens*output_usd_per_million)/1000000) filter(where input_tokens is not null and output_tokens is not null),0) as estimated_usd from public.lexorune_ai_pilot_usage where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC' group by purpose,provider,model order by purpose,provider,model) g),'[]'::jsonb)) from public.lexorune_ai_pilot_usage where created_at>=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
$$;
revoke all on function public.lexorune_ai_pilot_summary() from public,anon,authenticated;
grant execute on function public.lexorune_ai_pilot_summary() to service_role;
