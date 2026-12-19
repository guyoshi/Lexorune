-- Volume exemption only for individually approved speech testers. No default enrollment.
create table if not exists lexorune_guardian_private.speech_test_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now()
);
alter table lexorune_guardian_private.speech_test_accounts enable row level security;
revoke all on lexorune_guardian_private.speech_test_accounts from public, anon, authenticated;
grant select on lexorune_guardian_private.speech_test_accounts to service_role;
comment on table lexorune_guardian_private.speech_test_accounts is 'Explicit speech-only beta volume exemptions; provision individually outside repository. No official assessment overrides.';

CREATE OR REPLACE FUNCTION public.lexorune_forest_guardian_beta_reserve(p_user uuid, p_request uuid, p_locale text, p_form integer, p_ordinal integer, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
 tester boolean:=exists(select 1 from lexorune_guardian_private.speech_test_accounts where user_id=p_user);
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,4,6,8,10,11) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) or exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) then return 'duplicate';end if;
 if not tester and (b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100)) then return 'global_limit';end if;
 if not tester and ((select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')>=30) then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms);
 if not tester then update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;end if;
 return 'reserved';
end $function$;

CREATE OR REPLACE FUNCTION public.lexorune_guardian_beta_reserve(p_user uuid, p_request uuid, p_locale text, p_form integer, p_ordinal integer, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
 tester boolean:=exists(select 1 from lexorune_guardian_private.speech_test_accounts where user_id=p_user);
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,3,7,9) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) or exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) then return 'duplicate';end if;
 if not tester and (b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100)) then return 'global_limit';end if;
 if not tester and ((select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')>=30) then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms);
 if not tester then update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;end if;
 return 'reserved';
end $function$;

CREATE OR REPLACE FUNCTION public.lexorune_speech_practice_reserve(p_user uuid, p_request uuid, p_locale text, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
 tester boolean:=exists(select 1 from lexorune_guardian_private.speech_test_accounts where user_id=p_user);
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if not tester and (b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100)) then return 'global_limit';end if;
 if not tester and ((select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')>=30) then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms,asr_model) values(p_request,p_user,p_locale,null,null,p_audio_ms,'whisper-large-v3-turbo');
 if not tester then update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;end if;
 return 'reserved';
end $function$;

CREATE OR REPLACE FUNCTION lexorune_guardian_private.phase_beta_reserve(p_run uuid, p_user uuid, p_request uuid, p_ordinal integer, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.island_phase_beta_runs%rowtype;b public.guardian_beta_budget%rowtype;today date:=(now() at time zone 'UTC')::date;
 tester boolean:=exists(select 1 from lexorune_guardian_private.speech_test_accounts where user_id=p_user);
begin
 if p_request is null or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into r from public.island_phase_beta_runs where id=p_run and user_id=p_user for update;
 if not found or r.completed_at is not null or p_ordinal is null or p_ordinal<>jsonb_array_length(r.receipts) or (r.tasks->p_ordinal->>'modality') is distinct from 'speaking' or not lexorune_guardian_private.phase_beta_ready(r.adventure_id,p_user,r.target_locale,r.phase_id) then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) or exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if not tester and (b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100)) then return 'global_limit';end if;
 if not tester and ((select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')>=30) then return 'daily_limit';end if;
 if exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.island_phase_beta_audio_attempts(request_id,run_id,user_id,ordinal,audio_ms) values(p_request,p_run,p_user,p_ordinal,p_audio_ms);
 if not tester then update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;end if;return 'reserved';
end $function$;
