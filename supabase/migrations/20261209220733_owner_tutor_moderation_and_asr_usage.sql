-- Additional owner-only tutor, moderation and speech purposes.
alter table public.lexorune_ai_pilot_usage drop constraint lexorune_ai_pilot_usage_purpose_check;
alter table public.lexorune_ai_pilot_usage add constraint lexorune_ai_pilot_usage_purpose_check check(purpose in ('question','real_life','create','chat','prepare_world','daily_greeting','memory_question','moderation_input','moderation_output','transcription','lesson_help','oral_feedback','phrase_feedback'));
create or replace function public.lexorune_ai_pilot_reserve(p_user uuid,p_request uuid,p_purpose text,p_tokens integer)
returns text language plpgsql security invoker set search_path='' as $$
declare v_day timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_tokens is null or p_tokens not between 1 and 3500 or p_purpose is null or p_purpose not in ('question','real_life','create','chat','prepare_world','daily_greeting','memory_question','moderation_input','moderation_output','transcription','lesson_help','oral_feedback','phrase_feedback') or p_user is distinct from '8952017f-b1a7-4bd0-91f2-c6bd83e7299c'::uuid or p_request is null then return 'invalid';end if;
 perform pg_catalog.pg_advisory_xact_lock(672311029);
 if exists(select 1 from public.lexorune_ai_pilot_usage where request_id=p_request) then return 'duplicate';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where status='reserved' and created_at>now()-interval '90 seconds') then return 'busy';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where user_id=p_user and created_at>now()-interval '3 seconds') then return 'cooldown';end if;
 insert into public.lexorune_ai_pilot_usage(request_id,user_id,purpose,reserved_tokens) values(p_request,p_user,p_purpose,p_tokens);
 return 'reserved';
end;$$;
revoke all on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) to service_role;

alter table public.lexorune_ai_pilot_usage add column audio_seconds numeric check(audio_seconds>=0), add column audio_usd_per_hour numeric check(audio_usd_per_hour>=0);
create function public.lexorune_asr_summary() returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(g)),'[]'::jsonb) from (
 select to_char(date_trunc('month',created_at at time zone 'UTC'),'YYYY-MM') as month,model,count(*) as calls,count(*) filter(where status='ok') as successful,count(*) filter(where audio_seconds is null) as unknown,coalesce(sum(greatest(audio_seconds,10)) filter(where audio_seconds is not null),0) as billed_seconds,coalesce(sum(greatest(audio_seconds,10)*audio_usd_per_hour/3600) filter(where audio_seconds is not null),0) as estimated_usd from public.lexorune_ai_pilot_usage where purpose='transcription' group by 1,2 order by 1 desc,2) g;
$$;
revoke all on function public.lexorune_asr_summary() from public,anon,authenticated;
grant execute on function public.lexorune_asr_summary() to service_role;
