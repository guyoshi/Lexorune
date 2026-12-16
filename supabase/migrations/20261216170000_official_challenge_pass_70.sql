-- Aprovação do desafio oficial: 70% de acertos (antes exigia 100%). Mesma função, só muda o critério de aprovação.
create or replace function lexorune_guardian_private.phase_beta_commit(p_run uuid,p_user uuid,p_ordinal integer,p_step text,p_result text,p_source text,p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.island_phase_beta_runs%rowtype;m text;n integer;items jsonb;won boolean;at_time timestamptz:=now();
begin
 select * into r from public.island_phase_beta_runs where id=p_run and user_id=p_user for update;
 if not found or not lexorune_guardian_private.phase_beta_ready(r.adventure_id,p_user,r.target_locale,r.phase_id) then return false;end if;
 if p_ordinal is null or p_ordinal<0 or p_ordinal>=jsonb_array_length(r.tasks) or p_step is null or p_step is distinct from r.tasks->p_ordinal->>'step' or p_result is null or p_result not in ('correct','incorrect','unassessed') then return false;end if;
 n:=jsonb_array_length(r.receipts);m:=r.tasks->p_ordinal->>'modality';
 if p_ordinal<n then return true;end if;
 if r.completed_at is not null or p_ordinal<>n then return false;end if;
 if p_result='unassessed' then
 if p_source is distinct from 'self_report' then return false;end if;
 elsif m='speaking' then
 if p_source is distinct from 'server_audio' or not exists(select 1 from public.island_phase_beta_audio_attempts a where a.request_id=p_request and a.run_id=r.id and a.user_id=p_user and a.ordinal=p_ordinal and a.status=p_result) then return false;end if;
 elsif m='listening' then
 if p_source is distinct from 'server_audio' or not p_ordinal=any(r.delivered) then return false;end if;
 elsif m not in ('reading','writing') or p_source is distinct from 'server_text' then return false;end if;
 items:=r.receipts||jsonb_build_array(jsonb_build_object('ordinal',p_ordinal,'step',p_step,'modality',m,'result',p_result,'source',p_source,'checked_at',at_time));
 if jsonb_array_length(items)=jsonb_array_length(r.tasks) then
 won:=(select count(*) filter (where i->>'result'='correct') from jsonb_array_elements(items) i)*10>=jsonb_array_length(items)*7;
 if won then
 if r.mode='transfer' then
 insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version,transfer_at) values(r.adventure_id,p_user,r.phase_id,r.target_locale,r.route_version,at_time) on conflict(adventure_id,phase_id,target_locale,route_version) do nothing;
 else
 update public.locale_phase_approvals set retained_at=at_time where adventure_id=r.adventure_id and user_id=p_user and target_locale=r.target_locale and phase_id=r.phase_id and route_version=r.route_version and transfer_at<=r.started_at-interval '24 hours' and retained_at is null;
 if not found and not exists(select 1 from public.locale_phase_approvals where adventure_id=r.adventure_id and user_id=p_user and target_locale=r.target_locale and phase_id=r.phase_id and route_version=r.route_version and retained_at is not null) then return false;end if;
 end if;end if;
 update public.island_phase_beta_runs set receipts=items,completed_at=at_time,passed=won where id=r.id;
 else update public.island_phase_beta_runs set receipts=items where id=r.id;end if;return true;
end $$;
