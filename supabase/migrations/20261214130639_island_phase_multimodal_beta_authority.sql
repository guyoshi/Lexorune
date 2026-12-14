-- Isolated beta authority: revised teaching, independent tasks, existing route approvals, shared speech budget.
create table public.island_phase_beta_runs(
 id uuid primary key default gen_random_uuid(), adventure_id uuid not null, user_id uuid not null,
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 phase_id text not null check(phase_id in ('island.greet','island.courtesy','island.name','island.repair','island.state','island.identify','island.have','island.need','island.location','island.help')),
 route_version text not null default '0.1.0' check(route_version='0.1.0'),
 content_revision text not null default 'island-phase-multimodal-v1' check(content_revision='island-phase-multimodal-v1'),
 mode text not null check(mode in ('transfer','retention')),
 bank_hash text not null check(bank_hash ~ '^[a-f0-9]{64}$'),
 tasks jsonb not null check(jsonb_typeof(tasks)='array' and jsonb_array_length(tasks) between 4 and 80),
 receipts jsonb not null default '[]' check(jsonb_typeof(receipts)='array' and jsonb_array_length(receipts)<=80),
 delivered integer[] not null default '{}',started_at timestamptz not null default now(),completed_at timestamptz,passed boolean,
 check((completed_at is null)=(passed is null)),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(target_locale,phase_id,route_version) references public.curriculum_locale_phases(target_locale,phase_id,route_version)
);
create unique index island_phase_beta_one_open on public.island_phase_beta_runs(adventure_id,target_locale,phase_id,mode) where completed_at is null;
create table public.island_phase_beta_audio_attempts(
 request_id uuid primary key,run_id uuid not null references public.island_phase_beta_runs(id) on delete cascade,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 ordinal integer not null check(ordinal between 0 and 79),audio_ms integer not null check(audio_ms between 350 and 15000),
 created_at timestamptz not null default now(),status text not null default 'reserved' check(status in ('reserved','correct','incorrect','inconclusive','unavailable'))
);
create index island_phase_beta_audio_user_recent on public.island_phase_beta_audio_attempts(user_id,created_at desc);
alter table public.island_phase_beta_runs enable row level security;
alter table public.island_phase_beta_audio_attempts enable row level security;
revoke all on public.island_phase_beta_runs,public.island_phase_beta_audio_attempts from public,anon,authenticated,service_role;
grant select on public.island_phase_beta_runs to service_role;
grant select,update on public.island_phase_beta_audio_attempts to service_role;

CREATE FUNCTION lexorune_guardian_private.phase_beta_practiced(p_adventure uuid, p_user uuid, p_locale text, p_phase text, p_route text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select p_route='0.1.0' and p_user is not null and lexorune_guardian_private.owns_adventure(p_adventure,p_user,p_locale)
 and exists(select 1 from public.adventures a where a.id=p_adventure and a.user_id=p_user and a.target_locale=p_locale)
 and exists(select 1 from (values
 ('island.greet','island.greet'),('island.courtesy','island.courtesy.1'),('island.courtesy','island.courtesy.2'),
 ('island.name','island.name.1'),('island.name','island.name.2'),
 ('island.repair','island.repair.1'),('island.repair','island.repair.2'),('island.repair','island.repair.3'),
 ('island.state','island.state.1'),('island.state','island.state.2'),('island.identify','island.identify.1'),('island.identify','island.identify.2'),
 ('island.have','island.have.1'),('island.have','island.have.2'),('island.have','island.have.3'),
 ('island.need','island.need.1'),('island.need','island.need.2'),('island.need','island.need.3'),
 ('island.location','island.location.1'),('island.location','island.location.2'),('island.location','island.location.3'),
 ('island.help','island.help.1'),('island.help','island.help.2'),('island.help','island.help.3')
 ) required(phase,lesson) where required.phase=p_phase group by required.phase having bool_and(exists(
  select 1 from public.island_revised_learning h cross join lateral jsonb_array_elements(h.state->'runs') run
  where h.adventure_id=p_adventure and h.user_id=p_user and h.target_locale=p_locale and h.lesson_id=required.lesson and h.contract='island-revised-learning-v1'
  and run->>'mode'='practice' and run->>'phase_id'=p_phase and run->>'target_locale'=p_locale and run->>'route_version'=p_route
  and run->>'content_revision'=case when required.lesson='island.greet' then 'greet-reference-preview-3' else 'island-reference-preview-1:'||required.lesson end
  and run->>'completed_at' is not null and (run->>'cursor')::integer=(run->>'total')::integer and (run->>'total')::integer>0
  and (select count(*) from jsonb_array_elements(h.state->'receipts') r where r->>'run_id'=run->>'id')=(run->>'total')::integer
 )));
$function$;
revoke all on function lexorune_guardian_private.phase_beta_practiced(uuid,uuid,text,text,text) from public,anon,authenticated;
create function lexorune_guardian_private.phase_beta_ready(p_adventure uuid,p_user uuid,p_locale text,p_phase text)
returns boolean language sql stable security definer set search_path='' as $$
 select lexorune_guardian_private.phase_beta_practiced(p_adventure,p_user,p_locale,p_phase,'0.1.0')
 and exists(select 1 from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version and w.enabled
 where r.phase_id=p_phase and r.target_locale=p_locale and r.route_version='0.1.0' and r.world_id='island' and r.released
 and not exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
 select 1 from jsonb_array_elements_text(g.group_value) m(member_id) join public.locale_phase_approvals a on a.adventure_id=p_adventure and a.user_id=p_user and a.target_locale=p_locale and a.phase_id=m.member_id and a.route_version=r.route_version)))
 and exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision and pa.user_id=p.user_id
 where p.adventure_id=p_adventure and p.user_id=p_user and p.world_id='island' and p.target_locale=p_locale and p.curriculum_version='0.1.0')
$$;
create function lexorune_guardian_private.phase_beta_begin(p_adventure uuid,p_user uuid,p_locale text,p_phase text,p_mode text,p_hash text,p_tasks jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare r uuid; a public.locale_phase_approvals%rowtype;
begin
 if p_mode is null or p_mode not in ('transfer','retention') or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' or p_tasks is null or jsonb_typeof(p_tasks)<>'array' then return null;end if;
 if jsonb_array_length(p_tasks) not between 4 and 80 or exists(select 1 from jsonb_array_elements(p_tasks) t where t->>'step' is null or length(t->>'step') not between 1 and 200 or t->>'modality' is null or t->>'modality' not in ('speaking','listening','reading','writing')) or (select count(distinct t->>'step') from jsonb_array_elements(p_tasks) t)<>jsonb_array_length(p_tasks) or (select count(distinct t->>'modality') from jsonb_array_elements(p_tasks) t)<>4 then return null;end if;
 if not lexorune_guardian_private.phase_beta_ready(p_adventure,p_user,p_locale,p_phase) then return null;end if;
 perform pg_catalog.pg_advisory_xact_lock(hashtextextended('phase-beta:'||p_adventure::text||':'||p_phase,0));
 select * into a from public.locale_phase_approvals where adventure_id=p_adventure and user_id=p_user and target_locale=p_locale and phase_id=p_phase and route_version='0.1.0';
 if (p_mode='transfer' and found) or (p_mode='retention' and (not found or a.retained_at is not null or a.transfer_at>now()-interval '24 hours')) then return null;end if;
 select id into r from public.island_phase_beta_runs where adventure_id=p_adventure and user_id=p_user and target_locale=p_locale and phase_id=p_phase and mode=p_mode and completed_at is null;
 if found then
 if not exists(select 1 from public.island_phase_beta_runs where id=r and bank_hash=p_hash and tasks=p_tasks) then return null;end if;return r;
 end if;
 if (select count(*) from public.island_phase_beta_runs where user_id=p_user and started_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=30 then return null;end if;
 insert into public.island_phase_beta_runs(adventure_id,user_id,target_locale,phase_id,mode,bank_hash,tasks) values(p_adventure,p_user,p_locale,p_phase,p_mode,p_hash,p_tasks) returning id into r;return r;
end $$;
create function lexorune_guardian_private.phase_beta_deliver(p_run uuid,p_user uuid,p_ordinal integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.island_phase_beta_runs%rowtype;
begin
 select * into r from public.island_phase_beta_runs where id=p_run and user_id=p_user for update;
 if not found or r.completed_at is not null or p_ordinal is null or p_ordinal<>jsonb_array_length(r.receipts) or (r.tasks->p_ordinal->>'modality') is distinct from 'listening' or not lexorune_guardian_private.phase_beta_ready(r.adventure_id,p_user,r.target_locale,r.phase_id) then return false;end if;
 if not p_ordinal=any(r.delivered) then update public.island_phase_beta_runs set delivered=array_append(delivered,p_ordinal) where id=r.id;end if;return true;
end $$;
create function lexorune_guardian_private.phase_beta_reserve(p_run uuid,p_user uuid,p_request uuid,p_ordinal integer,p_audio_ms integer)
returns text language plpgsql security definer set search_path='' as $$
declare r public.island_phase_beta_runs%rowtype;b public.guardian_beta_budget%rowtype;today date:=(now() at time zone 'UTC')::date;
begin
 if p_request is null or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into r from public.island_phase_beta_runs where id=p_run and user_id=p_user for update;
 if not found or r.completed_at is not null or p_ordinal is null or p_ordinal<>jsonb_array_length(r.receipts) or (r.tasks->p_ordinal->>'modality') is distinct from 'speaking' or not lexorune_guardian_private.phase_beta_ready(r.adventure_id,p_user,r.target_locale,r.phase_id) then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.island_phase_beta_audio_attempts where request_id=p_request) or exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.island_phase_beta_audio_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')+(select count(*) from public.guardian_beta_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.island_phase_beta_audio_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) or exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.island_phase_beta_audio_attempts(request_id,run_id,user_id,ordinal,audio_ms) values(p_request,p_run,p_user,p_ordinal,p_audio_ms);
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;return 'reserved';
end $$;
create function lexorune_guardian_private.phase_beta_commit(p_run uuid,p_user uuid,p_ordinal integer,p_step text,p_result text,p_source text,p_request uuid)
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
 won:=not exists(select 1 from jsonb_array_elements(items) i where i->>'result' is distinct from 'correct');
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
create function public.lexorune_phase_beta_ready(p_adventure uuid,p_user uuid,p_locale text,p_phase text) returns boolean language sql security invoker set search_path='' as $$select lexorune_guardian_private.phase_beta_ready(p_adventure,p_user,p_locale,p_phase)$$;
revoke all on function lexorune_guardian_private.phase_beta_ready(uuid,uuid,text,text),public.lexorune_phase_beta_ready(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.phase_beta_ready(uuid,uuid,text,text),public.lexorune_phase_beta_ready(uuid,uuid,text,text) to service_role;
create function public.lexorune_phase_beta_begin(p_adventure uuid,p_user uuid,p_locale text,p_phase text,p_mode text,p_hash text,p_tasks jsonb) returns uuid language sql security invoker set search_path='' as $$select lexorune_guardian_private.phase_beta_begin(p_adventure,p_user,p_locale,p_phase,p_mode,p_hash,p_tasks)$$;
revoke all on function lexorune_guardian_private.phase_beta_begin(uuid,uuid,text,text,text,text,jsonb),public.lexorune_phase_beta_begin(uuid,uuid,text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.phase_beta_begin(uuid,uuid,text,text,text,text,jsonb),public.lexorune_phase_beta_begin(uuid,uuid,text,text,text,text,jsonb) to service_role;
create function public.lexorune_phase_beta_deliver(p_run uuid,p_user uuid,p_ordinal integer) returns boolean language sql security invoker set search_path='' as $$select lexorune_guardian_private.phase_beta_deliver(p_run,p_user,p_ordinal)$$;
revoke all on function lexorune_guardian_private.phase_beta_deliver(uuid,uuid,integer),public.lexorune_phase_beta_deliver(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.phase_beta_deliver(uuid,uuid,integer),public.lexorune_phase_beta_deliver(uuid,uuid,integer) to service_role;
create function public.lexorune_phase_beta_reserve(p_run uuid,p_user uuid,p_request uuid,p_ordinal integer,p_audio_ms integer) returns text language sql security invoker set search_path='' as $$select lexorune_guardian_private.phase_beta_reserve(p_run,p_user,p_request,p_ordinal,p_audio_ms)$$;
revoke all on function lexorune_guardian_private.phase_beta_reserve(uuid,uuid,uuid,integer,integer),public.lexorune_phase_beta_reserve(uuid,uuid,uuid,integer,integer) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.phase_beta_reserve(uuid,uuid,uuid,integer,integer),public.lexorune_phase_beta_reserve(uuid,uuid,uuid,integer,integer) to service_role;
create function public.lexorune_phase_beta_commit(p_run uuid,p_user uuid,p_ordinal integer,p_step text,p_result text,p_source text,p_request uuid) returns boolean language sql security invoker set search_path='' as $$select lexorune_guardian_private.phase_beta_commit(p_run,p_user,p_ordinal,p_step,p_result,p_source,p_request)$$;
revoke all on function lexorune_guardian_private.phase_beta_commit(uuid,uuid,integer,text,text,text,uuid),public.lexorune_phase_beta_commit(uuid,uuid,integer,text,text,text,uuid) from public,anon,authenticated;
grant execute on function lexorune_guardian_private.phase_beta_commit(uuid,uuid,integer,text,text,text,uuid),public.lexorune_phase_beta_commit(uuid,uuid,integer,text,text,text,uuid) to service_role;
