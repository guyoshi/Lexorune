-- Village Guardian (Charlie, resident dog) server contract, STAGED: contract disabled, nothing visible, Island tables untouched.
-- Speech is judged by closed-domain match after ASR transcription (same provider path as the Island Guardian); no generative judge (ADR-0021).
begin;
insert into public.guardian_assessment_contracts(world_id,target_locale,content_revision,next_world_id,resident_id,enabled)
select 'village',v,'village-guardian-audio-v1','forest','dog',false from unnest(array['en-GB','en-US','es-ES','es-MX']) v on conflict do nothing;
create unique index if not exists guardian_village_one_open on public.guardian_assessment_runs(adventure_id,target_locale,content_revision) where completed_at is null and content_revision='village-guardian-audio-v1';
create table public.village_guardian_receipts(
 run_id uuid not null references public.guardian_assessment_runs(id) on delete cascade,
 ordinal smallint not null check(ordinal between 0 and 14),
 modality text not null check(modality=case when ordinal in (0,2,4,6,8,10) then 'interaction' when ordinal in (1,3,5,7,9) then 'listening' when ordinal=11 then 'writing' else 'reading' end),
 result text not null check(result in ('correct','incorrect','ungraded')),
 evidence text not null check(evidence in ('server_audio','server_text','human_review','unavailable')),
 checked_at timestamptz not null default now(),
 check(result='ungraded' or (modality in ('interaction','listening') and evidence in ('server_audio','human_review')) or (modality in ('writing','reading') and evidence in ('server_text','human_review'))),
 primary key(run_id,ordinal)
);
create table public.village_guardian_deliveries(
 run_id uuid not null references public.guardian_assessment_runs(id) on delete cascade,
 ordinal smallint not null check(ordinal in (0,1,2,3,4,5,6,7,8,9,10)),
 delivered_at timestamptz not null default now(),primary key(run_id,ordinal)
);
alter table public.village_guardian_receipts enable row level security;
alter table public.village_guardian_deliveries enable row level security;
revoke all on public.village_guardian_receipts,public.village_guardian_deliveries from public,anon,authenticated;
grant select,insert,update on public.village_guardian_receipts to service_role;
grant select,insert on public.village_guardian_deliveries to service_role;
create function lexorune_guardian_private.eligible_village(p_adventure uuid,p_user uuid,p_locale text)
returns boolean language sql stable security definer set search_path='' as $$
 select lexorune_guardian_private.owns_adventure(p_adventure,p_user,p_locale)
 and exists(select 1 from public.guardian_assessment_contracts c where c.world_id='village' and c.target_locale=p_locale and c.content_revision='village-guardian-audio-v1' and c.enabled)
 and exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision and pa.user_id=p.user_id where p.adventure_id=p_adventure and p.user_id=p_user and p.world_id='village' and p.target_locale=p_locale and p.curriculum_version='0.1.0')
 and exists(select 1 from public.curriculum_locale_phases i where i.world_id='village' and i.target_locale=p_locale and i.route_version='0.1.0' and i.released)
 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='village' and i.target_locale=p_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=p_adventure and a.user_id=p_user and a.target_locale=p_locale and a.phase_id=i.phase_id and a.route_version=i.route_version));
$$;
revoke all on function lexorune_guardian_private.eligible_village(uuid,uuid,text) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.eligible_village(uuid,uuid,text) to service_role;
create function public.lexorune_village_guardian_eligible(p_adventure uuid,p_user uuid,p_locale text)
returns boolean language sql stable security invoker set search_path='' as $$select lexorune_guardian_private.eligible_village(p_adventure,p_user,p_locale)$$;
create function public.lexorune_village_guardian_begin(p_adventure uuid,p_user uuid,p_locale text)
returns uuid language plpgsql security invoker set search_path='' as $$
declare r uuid; f integer;
begin
 if not public.lexorune_village_guardian_eligible(p_adventure,p_user,p_locale) then return null;end if;
 perform pg_advisory_xact_lock(hashtextextended('guardian-village:'||p_adventure::text,0));
 if not public.lexorune_village_guardian_eligible(p_adventure,p_user,p_locale) then return null;end if;
 if exists(select 1 from public.guardian_rescues where adventure_id=p_adventure and target_locale=p_locale and world_id='village') then return null;end if;
 select id into r from public.guardian_assessment_runs where adventure_id=p_adventure and user_id=p_user and target_locale=p_locale and content_revision='village-guardian-audio-v1' and completed_at is null;
 if found then return r;end if;
 if (select count(*) from public.guardian_assessment_runs where user_id=p_user and started_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=10 then return null;end if;
 select count(*)%4 into f from public.guardian_assessment_runs where adventure_id=p_adventure and target_locale=p_locale and content_revision='village-guardian-audio-v1';
 insert into public.guardian_assessment_runs(adventure_id,user_id,world_id,target_locale,content_revision,form) values(p_adventure,p_user,'village',p_locale,'village-guardian-audio-v1',f) returning id into r;
 return r;
end $$;
create function public.lexorune_village_guardian_finalize(p_run_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.guardian_assessment_runs%rowtype;c public.guardian_assessment_contracts%rowtype;n integer;
begin
 select * into r from public.guardian_assessment_runs where id=p_run_id and content_revision='village-guardian-audio-v1' for update;
 if not found then return false;end if;
 select * into c from public.guardian_assessment_contracts where world_id=r.world_id and target_locale=r.target_locale and content_revision=r.content_revision and enabled;
 if not found then return false;end if;
 if not lexorune_guardian_private.owns_adventure(r.adventure_id,r.user_id,r.target_locale) then return false;end if;
 select count(*) into n from public.village_guardian_receipts e where e.run_id=r.id and e.result='correct' and e.checked_at>=r.started_at and e.checked_at<=now();
 if n<>15 then return false;end if;
 update public.guardian_assessment_runs set completed_at=coalesce(completed_at,now()) where id=r.id;
 insert into public.guardian_rescues(adventure_id,user_id,target_locale,world_id,resident_id,next_world_id,run_id)
 values(r.adventure_id,r.user_id,r.target_locale,r.world_id,c.resident_id,c.next_world_id,r.id)
 on conflict(adventure_id,target_locale,world_id) do nothing;
 return true;
end $$;
create function public.lexorune_village_guardian_commit(p_run uuid,p_user uuid,p_ordinal integer,p_result text,p_evidence text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.guardian_assessment_runs%rowtype; old public.village_guardian_receipts%rowtype;n integer;m text;won boolean:=false;
begin
 select * into r from public.guardian_assessment_runs where id=p_run and user_id=p_user and content_revision='village-guardian-audio-v1' for update;
 if not found or not public.lexorune_village_guardian_eligible(r.adventure_id,p_user,r.target_locale) then raise exception 'unavailable' using errcode='42501';end if;
 if p_ordinal is null or p_ordinal not between 0 and 14 or p_result is null or p_result not in ('correct','incorrect') then raise exception 'invalid receipt';end if;
 select * into old from public.village_guardian_receipts where run_id=p_run and ordinal=p_ordinal;
 if found then return jsonb_build_object('result',old.result,'replayed',true);end if;
 select count(*) into n from public.village_guardian_receipts where run_id=p_run;
 if r.completed_at is not null or n<>p_ordinal then raise exception 'out of order';end if;
 m:=case when p_ordinal in (0,2,4,6,8,10) then 'interaction' when p_ordinal in (1,3,5,7,9) then 'listening' when p_ordinal=11 then 'writing' else 'reading' end;
 if m in ('interaction','listening') then
  if p_evidence is distinct from 'server_audio' or not exists(select 1 from public.village_guardian_deliveries d where d.run_id=p_run and d.ordinal=p_ordinal and d.delivered_at>=r.started_at) then raise exception 'audio required';end if;
 elsif p_evidence is distinct from 'server_text' then raise exception 'text required';end if;
 insert into public.village_guardian_receipts(run_id,ordinal,modality,result,evidence) values(p_run,p_ordinal,m,p_result,p_evidence);
 if n=14 then
  won:=public.lexorune_village_guardian_finalize(p_run);
  if not won then update public.guardian_assessment_runs set completed_at=now() where id=p_run;end if;
 end if;
 return jsonb_build_object('result',p_result,'replayed',false,'rescued',won);
end $$;
revoke all on function public.lexorune_village_guardian_eligible(uuid,uuid,text),public.lexorune_village_guardian_begin(uuid,uuid,text),public.lexorune_village_guardian_finalize(uuid),public.lexorune_village_guardian_commit(uuid,uuid,integer,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_village_guardian_eligible(uuid,uuid,text),public.lexorune_village_guardian_begin(uuid,uuid,text),public.lexorune_village_guardian_finalize(uuid),public.lexorune_village_guardian_commit(uuid,uuid,integer,text,text) to service_role;
create function public.lexorune_village_guardian_beta_reserve(p_user uuid,p_request uuid,p_locale text,p_form integer,p_ordinal integer,p_audio_ms integer)
returns text language plpgsql security invoker set search_path='' as $fn$
begin
 if p_ordinal is null or p_ordinal not in (0,2,4,6,8,10) then return 'invalid';end if;
 return public.lexorune_forest_guardian_beta_reserve(p_user,p_request,p_locale,p_form,p_ordinal,p_audio_ms);
end $fn$;
revoke all on function public.lexorune_village_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.lexorune_village_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) to service_role;
DO $check$ BEGIN IF exists(select 1 from public.guardian_assessment_contracts where world_id='village' and enabled) THEN RAISE EXCEPTION 'village guardian must stay disabled'; END IF; END $check$;
commit;
