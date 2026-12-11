-- Official four-form assessment candidate. Keep every contract disabled until calibration.
alter table public.guardian_assessment_runs drop constraint guardian_assessment_runs_form_check;
alter table public.guardian_assessment_runs add constraint guardian_assessment_runs_form_check check(form between 0 and 3 and (content_revision<>'island-guardian-audio-v1' or form<2));
insert into public.guardian_assessment_contracts(world_id,target_locale,content_revision,next_world_id,resident_id,enabled)
select 'island',v,'island-guardian-audio-v2','village','rabbit',false from unnest(array['en-GB','en-US','es-ES','es-MX']) v;
create unique index guardian_v2_one_open on public.guardian_assessment_runs(adventure_id,target_locale,content_revision) where completed_at is null and content_revision='island-guardian-audio-v2';
create table public.guardian_audio_deliveries(
 run_id uuid not null references public.guardian_assessment_runs(id) on delete cascade,
 ordinal smallint not null check(ordinal in (0,1,2,3,4,5,7,8,9)),
 delivered_at timestamptz not null default now(),primary key(run_id,ordinal)
);
alter table public.guardian_audio_deliveries enable row level security;
revoke all on public.guardian_audio_deliveries from public,anon,authenticated;
grant select,insert on public.guardian_audio_deliveries to service_role;
create function public.lexorune_guardian_eligible_v2(p_adventure uuid,p_user uuid,p_locale text)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.adventures a where a.id=p_adventure and a.user_id=p_user and a.target_locale=p_locale)
 and exists(select 1 from public.guardian_assessment_contracts c where c.world_id='island' and c.target_locale=p_locale and c.content_revision='island-guardian-audio-v2' and c.enabled)
 and exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision where p.adventure_id=p_adventure and p.world_id='island' and p.target_locale=p_locale and p.curriculum_version='0.1.0')
 and (select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=p_locale and i.route_version='0.1.0' and i.released)=12
 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=p_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=p_adventure and a.user_id=p_user and a.target_locale=p_locale and a.phase_id=i.phase_id and a.route_version=i.route_version));
$$;
create function public.lexorune_guardian_begin_v2(p_adventure uuid,p_user uuid,p_locale text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare r uuid; f integer;
begin
 perform 1 from public.adventures where id=p_adventure and user_id=p_user and target_locale=p_locale for update;
 if not found or not public.lexorune_guardian_eligible_v2(p_adventure,p_user,p_locale) then return null;end if;
 if exists(select 1 from public.guardian_rescues where adventure_id=p_adventure and target_locale=p_locale and world_id='island') then return null;end if;
 select id into r from public.guardian_assessment_runs where adventure_id=p_adventure and user_id=p_user and target_locale=p_locale and content_revision='island-guardian-audio-v2' and completed_at is null;
 if found then return r;end if;
 if (select count(*) from public.guardian_assessment_runs where user_id=p_user and started_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=10 then return null;end if;
 select count(*)%4 into f from public.guardian_assessment_runs where adventure_id=p_adventure and target_locale=p_locale and content_revision='island-guardian-audio-v2';
 insert into public.guardian_assessment_runs(adventure_id,user_id,world_id,target_locale,content_revision,form) values(p_adventure,p_user,'island',p_locale,'island-guardian-audio-v2',f) returning id into r;
 return r;
end $$;
create function public.lexorune_guardian_commit_v2(p_run uuid,p_user uuid,p_ordinal integer,p_result text,p_evidence text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.guardian_assessment_runs%rowtype; old public.guardian_assessment_receipts%rowtype;n integer;m text;won boolean:=false;
begin
 select * into r from public.guardian_assessment_runs where id=p_run and user_id=p_user and content_revision='island-guardian-audio-v2' for update;
 if not found or not public.lexorune_guardian_eligible_v2(r.adventure_id,p_user,r.target_locale) then raise exception 'unavailable' using errcode='42501';end if;
 if p_ordinal is null or p_ordinal not between 0 and 12 or p_result is null or p_result not in ('correct','incorrect') then raise exception 'invalid receipt';end if;
 select * into old from public.guardian_assessment_receipts where run_id=p_run and ordinal=p_ordinal;
 if found then return jsonb_build_object('result',old.result,'replayed',true);end if;
 select count(*) into n from public.guardian_assessment_receipts where run_id=p_run;
 if r.completed_at is not null or n<>p_ordinal then raise exception 'out of order';end if;
 m:=case when p_ordinal in (0,2,3,7,9) then 'interaction' when p_ordinal in (1,4,5,8) then 'listening' when p_ordinal=6 then 'writing' else 'reading' end;
 if m in ('interaction','listening') then
  if p_evidence is distinct from 'server_audio' or not exists(select 1 from public.guardian_audio_deliveries d where d.run_id=p_run and d.ordinal=p_ordinal and d.delivered_at>=r.started_at) then raise exception 'audio required';end if;
 elsif p_evidence is distinct from 'server_text' then raise exception 'text required';end if;
 insert into public.guardian_assessment_receipts(run_id,ordinal,modality,result,evidence) values(p_run,p_ordinal,m,p_result,p_evidence);
 if n=12 then
  won:=public.lexorune_finalize_guardian(p_run);
  if not won then update public.guardian_assessment_runs set completed_at=now() where id=p_run;end if;
 end if;
 return jsonb_build_object('result',p_result,'replayed',false,'rescued',won);
end $$;
revoke all on function public.lexorune_guardian_eligible_v2(uuid,uuid,text),public.lexorune_guardian_begin_v2(uuid,uuid,text),public.lexorune_guardian_commit_v2(uuid,uuid,integer,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_eligible_v2(uuid,uuid,text),public.lexorune_guardian_begin_v2(uuid,uuid,text),public.lexorune_guardian_commit_v2(uuid,uuid,integer,text,text) to service_role;

