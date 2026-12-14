-- Route cutover after deploying island-phase-beta. Preserve all old history and practice.
CREATE OR REPLACE FUNCTION lexorune_private.start_island_run()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_locale text;v_version text;v_transfer timestamptz;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=new.adventure_id and user_id=auth.uid() for update;
 if not found or not exists(select 1 from public.lexorune_locale_route(new.adventure_id) r where r.phase_id=new.phase_id and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 select r.route_version into v_version from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.enabled and w.curriculum_version=r.route_version where r.phase_id=new.phase_id and r.target_locale=v_locale and r.released;
 if not found then raise exception 'phase unavailable' using errcode='42501';end if;
 if new.phase_id='island.boss' then raise exception 'official guardian only' using errcode='42501';end if;
 if new.phase_id in ('island.greet','island.courtesy','island.name','island.repair','island.state','island.identify','island.have','island.need','island.location','island.help') and new.mode in ('transfer','retention') then raise exception 'official phase beta only' using errcode='42501';end if;
 if new.phase_id like 'village.%' then new.activity_policy:='fixed-v1';new.activity_order:=null;end if;
 new.target_locale:=v_locale;new.route_version:=v_version;
 select count(*) into new.total from lexorune_private.locale_activity_keys where phase_id=new.phase_id and mode=new.mode and target_locale=v_locale and route_version=v_version;
 if new.activity_policy='adaptive-v1' and new.mode='practice' and new.phase_id not in ('island.book','island.boss') then
  -- Teach each authored chunk before recognition and independent recall. Retain the adaptive spelling policy.
  select array_agg(k.ordinal order by case when k.kind in ('discover','repeat') then 0 when k.kind='listen' then 1 when k.kind='choose' then 2 else 3 end,k.ordinal)
    into new.activity_order from lexorune_private.locale_activity_keys k
    where k.phase_id=new.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_version;
  new.total:=cardinality(new.activity_order);
 end if;
 if new.total=0 then raise exception 'mode unavailable' using errcode='22023';end if;
 if new.mode='transfer' and not exists(select 1 from public.island_study_runs where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version and mode='practice' and completed_at is not null) and not lexorune_private.revised_island_practice_complete(new.adventure_id,auth.uid(),v_locale,new.phase_id,v_version) then raise exception 'practice required' using errcode='42501';end if;
 if new.mode='retention' then
 select transfer_at into v_transfer from public.locale_phase_approvals where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version;
 if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;
 end if;
 return new;
end $function$;
create function lexorune_private.reject_replaced_island_receipt() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.island_study_runs r where r.id=new.run_id and (r.phase_id='island.boss' or (r.phase_id in ('island.greet','island.courtesy','island.name','island.repair','island.state','island.identify','island.have','island.need','island.location','island.help') and r.mode in ('transfer','retention')))) then raise exception 'use official beta assessment' using errcode='42501';end if;
 return new;
end $$;
revoke all on function lexorune_private.reject_replaced_island_receipt() from public,anon,authenticated;
create trigger aa_reject_replaced_island_receipt before insert on public.island_study_receipts for each row execute function lexorune_private.reject_replaced_island_receipt();
-- Both official speech routes consume the existing shared budget and per-user cap.
CREATE OR REPLACE FUNCTION public.lexorune_guardian_beta_reserve(p_user uuid, p_request uuid, p_locale text, p_form integer, p_ordinal integer, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,3,7,9) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) or exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms);
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;
 return 'reserved';
end $function$;
CREATE OR REPLACE FUNCTION lexorune_guardian_private.phase_beta_reserve(p_run uuid, p_user uuid, p_request uuid, p_ordinal integer, p_audio_ms integer)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.island_phase_beta_runs%rowtype;b public.guardian_beta_budget%rowtype;today date:=(now() at time zone 'UTC')::date;
begin
 if p_request is null or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into r from public.island_phase_beta_runs where id=p_run and user_id=p_user for update;
 if not found or r.completed_at is not null or p_ordinal is null or p_ordinal<>jsonb_array_length(r.receipts) or (r.tasks->p_ordinal->>'modality') is distinct from 'speaking' or not lexorune_guardian_private.phase_beta_ready(r.adventure_id,p_user,r.target_locale,r.phase_id) then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) or exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.guardian_beta_attempts where user_id=p_user and not development and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.island_phase_beta_audio_attempts(request_id,run_id,user_id,ordinal,audio_ms) values(p_request,p_run,p_user,p_ordinal,p_audio_ms);
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;return 'reserved';
end $function$;
