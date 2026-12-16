alter table public.guardian_beta_attempts drop constraint if exists guardian_beta_attempts_ordinal_check; alter table public.guardian_beta_attempts add constraint guardian_beta_attempts_ordinal_check check (ordinal in (0,2,3,4,6,7,8,9,10,11));
CREATE OR REPLACE FUNCTION public.lexorune_forest_guardian_beta_reserve(p_user uuid, p_request uuid, p_locale text, p_form integer, p_ordinal integer, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,4,6,8,10,11) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) or exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms);
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;
 return 'reserved';
end $function$
;
revoke all on function public.lexorune_forest_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) from public,anon,authenticated; grant execute on function public.lexorune_forest_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) to service_role;