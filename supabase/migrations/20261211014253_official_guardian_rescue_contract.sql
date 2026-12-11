-- Server-owned multimodal Guardian evidence and idempotent rescue.
-- No activation, no legacy approval conversion, no synthetic learner data.
begin;
create table public.guardian_assessment_contracts(
 world_id text not null, target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 content_revision text not null, next_world_id text not null, resident_id text not null,
 enabled boolean not null default false, primary key(world_id,target_locale,content_revision)
);
insert into public.guardian_assessment_contracts(world_id,target_locale,content_revision,next_world_id,resident_id)
select 'island',v,'island-guardian-audio-v1','village','rabbit' from unnest(array['en-GB','en-US','es-ES','es-MX']) v;
create table public.guardian_assessment_runs(
 id uuid primary key default gen_random_uuid(), adventure_id uuid not null references public.adventures(id) on delete cascade,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 world_id text not null,target_locale text not null,content_revision text not null,
 form integer not null check(form in (0,1)), started_at timestamptz not null default now(), completed_at timestamptz,
 foreign key(world_id,target_locale,content_revision) references public.guardian_assessment_contracts(world_id,target_locale,content_revision)
);
create table public.guardian_assessment_receipts(
 run_id uuid not null references public.guardian_assessment_runs(id) on delete cascade,
 ordinal smallint not null check(ordinal between 0 and 12),
 modality text not null check(modality=case when ordinal in (0,2,3,7,9) then 'interaction' when ordinal in (1,4,5,8) then 'listening' when ordinal=6 then 'writing' else 'reading' end),
 result text not null check(result in ('correct','incorrect','ungraded')),
 evidence text not null check(evidence in ('server_audio','server_text','human_review','unavailable')),
 checked_at timestamptz not null default now(),
 check(result='ungraded' or (modality in ('interaction','listening') and evidence in ('server_audio','human_review')) or (modality in ('writing','reading') and evidence in ('server_text','human_review'))),
 primary key(run_id,ordinal)
);
create table public.guardian_rescues(
 adventure_id uuid not null references public.adventures(id) on delete cascade,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 target_locale text not null,world_id text not null,resident_id text not null,next_world_id text not null,
 run_id uuid not null unique references public.guardian_assessment_runs(id) on delete cascade,
 rescued_at timestamptz not null default now(), primary key(adventure_id,target_locale,world_id)
);
alter table public.guardian_assessment_contracts enable row level security;
alter table public.guardian_assessment_runs enable row level security;
alter table public.guardian_assessment_receipts enable row level security;
alter table public.guardian_rescues enable row level security;
revoke all on public.guardian_assessment_contracts,public.guardian_assessment_runs,public.guardian_assessment_receipts,public.guardian_rescues from public,anon,authenticated;
grant select on public.guardian_rescues to authenticated;
create policy guardian_rescues_owner on public.guardian_rescues for select to authenticated using ((select auth.uid())=user_id and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=guardian_rescues.target_locale));
grant select,insert,update on public.guardian_assessment_runs,public.guardian_assessment_receipts to service_role;
grant select on public.guardian_assessment_contracts to service_role;
grant select,insert on public.guardian_rescues to service_role;
-- Future official assessor calls this only after recording verified, immutable evidence.
-- Conservative all-correct rule is a staging contract, not an activated pass threshold.
create function public.lexorune_finalize_guardian(p_run_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.guardian_assessment_runs%rowtype;c public.guardian_assessment_contracts%rowtype;n integer;
begin
 select * into r from public.guardian_assessment_runs where id=p_run_id for update;
 if not found then return false;end if;
 select * into c from public.guardian_assessment_contracts where world_id=r.world_id and target_locale=r.target_locale and content_revision=r.content_revision and enabled;
 if not found then return false;end if;
 if not exists(select 1 from public.adventures a where a.id=r.adventure_id and a.user_id=r.user_id and a.target_locale=r.target_locale) then return false;end if;
 select count(*) into n from public.guardian_assessment_receipts e where e.run_id=r.id and e.result='correct' and e.checked_at>=r.started_at and e.checked_at<=now();
 if n<>13 then return false;end if;
 update public.guardian_assessment_runs set completed_at=coalesce(completed_at,now()) where id=r.id;
 insert into public.guardian_rescues(adventure_id,user_id,target_locale,world_id,resident_id,next_world_id,run_id)
 values(r.adventure_id,r.user_id,r.target_locale,r.world_id,c.resident_id,c.next_world_id,r.id)
 on conflict(adventure_id,target_locale,world_id) do nothing;
 return true;
end $$;
revoke all on function public.lexorune_finalize_guardian(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_finalize_guardian(uuid) to service_role;
-- Safe read-only projection; no privilege escalation or client-controlled completion.
create function public.lexorune_guardian_rescues(p_adventure_id uuid)
returns table(world_id text,resident_id text,target_locale text,next_world_id text,rescued_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select r.world_id,r.resident_id,r.target_locale,r.next_world_id,r.rescued_at from public.guardian_rescues r
 where r.adventure_id=p_adventure_id and r.user_id=(select auth.uid()) order by r.rescued_at
$$;
revoke all on function public.lexorune_guardian_rescues(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_rescues(uuid) to authenticated;
commit;
