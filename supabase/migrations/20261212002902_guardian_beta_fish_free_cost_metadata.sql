alter table public.guardian_beta_attempts drop constraint guardian_beta_attempts_asr_model_check, add constraint guardian_beta_attempts_asr_model_check check(asr_model in ('whisper-large-v3','whisper-large-v3-turbo','fish-audio/transcribe-2-pro:free')), add constraint guardian_beta_fish_owner_only check(asr_model is distinct from 'fish-audio/transcribe-2-pro:free' or development), add column provider_cost_usd numeric check(provider_cost_usd between 0 and 100);
create or replace function public.lexorune_guardian_beta_usage_today() returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(g)),'[]'::jsonb) from (
 select coalesce(asr_model,'unrecorded') as model,count(*) as attempts,round(sum(audio_ms)::numeric/1000,2) as audio_seconds,
 count(*) filter(where semantic_attempted) as semantic_calls,coalesce(sum(semantic_input_tokens),0) as semantic_input_tokens,coalesce(sum(semantic_output_tokens),0) as semantic_output_tokens,
 count(*) filter(where semantic_attempted and (semantic_input_tokens is null or semantic_output_tokens is null)) as semantic_unknown,
 sum(provider_cost_usd) as provider_cost_usd,count(*) filter(where asr_model='fish-audio/transcribe-2-pro:free' and provider_cost_usd is null) as provider_cost_unknown
 from public.guardian_beta_attempts where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' group by asr_model order by asr_model
 ) g;
$$;