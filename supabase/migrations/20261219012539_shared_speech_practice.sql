-- Generic practice shares the existing adult beta quota and privacy contract.
-- No invented guardian form or ordinal, no ability to write official evidence.
alter table public.guardian_beta_attempts alter column form drop not null, alter column ordinal drop not null;
do $migration$ begin
 if not exists(select 1 from pg_constraint where conrelid='public.guardian_beta_attempts'::regclass and conname='guardian_beta_attempts_scope_check') then
  alter table public.guardian_beta_attempts add constraint guardian_beta_attempts_scope_check check((form is null and ordinal is null) or (form is not null and ordinal is not null));
 end if;
end $migration$;
create or replace function public.lexorune_speech_practice_reserve(p_user uuid,p_request uuid,p_locale text,p_audio_ms integer)
returns text language plpgsql security invoker set search_path='' as $$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms,asr_model) values(p_request,p_user,p_locale,null,null,p_audio_ms,'whisper-large-v3-turbo');
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;
 return 'reserved';
end $$;
revoke all on function public.lexorune_speech_practice_reserve(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.lexorune_speech_practice_reserve(uuid,uuid,text,integer) to service_role;
comment on function public.lexorune_speech_practice_reserve(uuid,uuid,text,integer) is 'Reserves one generic ASR attempt against the existing beta budget. No audio/transcript stored or official evidence.';
