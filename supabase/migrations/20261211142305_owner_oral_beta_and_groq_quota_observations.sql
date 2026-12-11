-- Creator-only development reservations use provider limits; public/official quotas unchanged.
alter table public.guardian_beta_attempts add column development boolean not null default false,
 add column asr_model text check(asr_model in ('whisper-large-v3','whisper-large-v3-turbo')),
 add column semantic_attempted boolean not null default false,
 add column semantic_input_tokens integer check(semantic_input_tokens between 0 and 10000),
 add column semantic_output_tokens integer check(semantic_output_tokens between 0 and 10000);
create or replace function public.lexorune_guardian_beta_reserve(p_user uuid,p_request uuid,p_locale text,p_form integer,p_ordinal integer,p_audio_ms integer)
returns text language plpgsql security invoker set search_path='' as $$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,3,7,9) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms);
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;
 return 'reserved';
end $$;
revoke all on function public.lexorune_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) to service_role;

create function public.lexorune_guardian_beta_owner_reserve(p_user uuid,p_request uuid,p_locale text,p_form integer,p_ordinal integer,p_audio_ms integer)
returns text language plpgsql security invoker set search_path='' as $$
begin
 if p_user is distinct from '8952017f-b1a7-4bd0-91f2-c6bd83e7299c'::uuid or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,3,7,9) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 perform 1 from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '60 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms,development) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms,true);
 return 'reserved';
end $$;
revoke all on function public.lexorune_guardian_beta_owner_reserve(uuid,uuid,text,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_beta_owner_reserve(uuid,uuid,text,integer,integer,integer) to service_role;
create table public.lexorune_groq_quota_latest(
 model text primary key check(model in ('whisper-large-v3','whisper-large-v3-turbo','openai/gpt-oss-20b','openai/gpt-oss-safeguard-20b')),
 observed_at timestamptz not null default now(),
 http_status integer not null check(http_status between 100 and 599),
 requests_limit integer check(requests_limit>=0),
 requests_remaining integer check(requests_remaining>=0),
 tokens_limit integer check(tokens_limit>=0),
 tokens_remaining integer check(tokens_remaining>=0),
 requests_reset text check(length(requests_reset)<=64),
 tokens_reset text check(length(tokens_reset)<=64),
 retry_after integer check(retry_after between 0 and 604800)
);
alter table public.lexorune_groq_quota_latest enable row level security;
revoke all on public.lexorune_groq_quota_latest from public,anon,authenticated,service_role;
grant select,insert,update on public.lexorune_groq_quota_latest to service_role;
create function public.lexorune_guardian_beta_usage_today() returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(g)),'[]'::jsonb) from (
 select coalesce(asr_model,'unrecorded') as model,count(*) as attempts,round(sum(audio_ms)::numeric/1000,2) as audio_seconds,
 count(*) filter(where semantic_attempted) as semantic_calls,coalesce(sum(semantic_input_tokens),0) as semantic_input_tokens,coalesce(sum(semantic_output_tokens),0) as semantic_output_tokens,
 count(*) filter(where semantic_attempted and (semantic_input_tokens is null or semantic_output_tokens is null)) as semantic_unknown
 from public.guardian_beta_attempts where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' group by asr_model order by asr_model
 ) g;
$$;
revoke all on function public.lexorune_guardian_beta_usage_today() from public,anon,authenticated;
grant execute on function public.lexorune_guardian_beta_usage_today() to service_role;
comment on table public.lexorune_groq_quota_latest is 'Latest observed provider rate headers only, no prompts, transcripts, audio or credentials. RPD and TPM, not daily token/audio balance.';
