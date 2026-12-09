-- Owner Studio cost history: aggregate only, without prompts, texts, user or asset identifiers.
create function public.lexorune_ai_cost_history() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object(
 'groq',coalesce((select jsonb_agg(to_jsonb(g)) from (
 select to_char(date_trunc('month',created_at at time zone 'UTC'),'YYYY-MM') as month,provider,model,purpose,count(*) as calls,count(*) filter(where status='ok') as successful,count(*) filter(where input_tokens is null or output_tokens is null) as unknown,coalesce(sum(input_tokens),0) as input_tokens,coalesce(sum(output_tokens),0) as output_tokens,coalesce(sum(reserved_tokens),0) as reserved_tokens,count(distinct user_id) as accounts,count(distinct (created_at at time zone 'UTC')::date) as active_days,coalesce(sum((input_tokens*input_usd_per_million+output_tokens*output_usd_per_million)/1000000) filter(where input_tokens is not null and output_tokens is not null),0) as estimated_usd
 from public.lexorune_ai_pilot_usage group by 1,2,3,4 order by 1 desc,2,3,4) g),'[]'::jsonb),
 'fish',coalesce((select jsonb_agg(to_jsonb(f)) from (
 select to_char(date_trunc('month',created_at at time zone 'UTC'),'YYYY-MM') as month,model,count(*) as reservations,count(*) filter(where state='ready') as ready,count(*) filter(where state<>'ready') as unresolved,sum(bytes) as reserved_bytes,coalesce(sum(bytes) filter(where state='ready'),0) as ready_bytes
 from public.audio_generation_ledger group by 1,2 order by 1 desc,2) f),'[]'::jsonb)
 );
$$;
revoke all on function public.lexorune_ai_cost_history() from public,anon,authenticated;
grant execute on function public.lexorune_ai_cost_history() to service_role;
