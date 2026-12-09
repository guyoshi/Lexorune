-- EXPERIMENT ONLY. Run against a disposable migrated Lexorune database, never production.
-- This is intentionally outside migrations; the transaction always rolls back.
-- No replacement of production grading triggers, no candidate activation.
begin;
create table lexorune_private.phase_content_revisions(
 target_locale text not null, phase_id text not null, route_version text not null,
 content_revision text not null, enabled boolean not null default false,
 primary key(target_locale,phase_id,route_version,content_revision),
 foreign key(target_locale,phase_id,route_version)
 references public.curriculum_locale_phases(target_locale,phase_id,route_version)
);
alter table lexorune_private.phase_content_revisions enable row level security;
revoke all on lexorune_private.phase_content_revisions from public,anon,authenticated;
insert into lexorune_private.phase_content_revisions(target_locale,phase_id,route_version,content_revision,enabled)
select target_locale,phase_id,route_version,'legacy-'||route_version,true from public.curriculum_locale_phases;
insert into lexorune_private.phase_content_revisions(target_locale,phase_id,route_version,content_revision,enabled)
select target_locale,phase_id,route_version,'greet-core-candidate-1',false from public.curriculum_locale_phases
where phase_id='island.greet' and route_version='0.1.0';

-- Candidate bank; keep historical locale_activity_keys completely unchanged.
create table lexorune_private.phase_revision_keys(
 target_locale text not null,phase_id text not null,route_version text not null,
 content_revision text not null,mode text not null check(mode in ('practice','transfer','retention')),
 ordinal integer not null check(ordinal>=0),step_id text not null,chunk_id text not null,
 kind text not null check(kind in ('discover','repeat','listen','choose','recall')),
 answers jsonb not null check(jsonb_typeof(answers)='array' and jsonb_array_length(answers)>0),
 primary key(target_locale,phase_id,route_version,content_revision,mode,ordinal),
 unique(target_locale,phase_id,route_version,content_revision,mode,step_id),
 foreign key(target_locale,phase_id,route_version,content_revision)
 references lexorune_private.phase_content_revisions(target_locale,phase_id,route_version,content_revision)
);
alter table lexorune_private.phase_revision_keys enable row level security;
revoke all on lexorune_private.phase_revision_keys from public,anon,authenticated;

-- Server-owned pin. Historical runs are backfilled with their actual route version,
-- not the latest content revision. No client INSERT or UPDATE grant on the new column.
alter table public.island_study_runs add column content_revision text;
update public.island_study_runs set content_revision='legacy-'||route_version;
alter table public.island_study_runs alter column content_revision set not null;
alter table public.island_study_runs add constraint island_run_revision_scope_fk
foreign key(target_locale,phase_id,route_version,content_revision)
references lexorune_private.phase_content_revisions(target_locale,phase_id,route_version,content_revision);
-- Prototype has not modified the live start trigger; this trigger preserves legacy
-- insertion behavior in the disposable test only. Future server selection must replace
-- it in the same migration that connects all grading/eligibility consumers.
create function lexorune_private.stage_legacy_run_pin() returns trigger
language plpgsql set search_path='' as $$
begin
 new.content_revision:='legacy-'||new.route_version;
 return new;
end $$;
revoke all on function lexorune_private.stage_legacy_run_pin() from public,anon,authenticated;
-- PostgreSQL fires BEFORE triggers alphabetically: start_island_run must populate route first.
create trigger zz_stage_legacy_run_pin before insert on public.island_study_runs
for each row execute function lexorune_private.stage_legacy_run_pin();

-- IMPORT_CANDIDATE_GREETING_KEYS

-- Synthetic regression of structural invariants, not a proof of candidate grading.
do $$
begin
 if (select count(*) from lexorune_private.phase_content_revisions where content_revision='greet-core-candidate-1')<>4 then raise exception 'expected four variants';end if;
 if exists(select 1 from lexorune_private.phase_content_revisions where content_revision='greet-core-candidate-1' and enabled) then raise exception 'candidate must remain disabled';end if;
 if exists(select 1 from public.island_study_runs where content_revision<>'legacy-'||route_version) then raise exception 'historical run repinned';end if;
 if has_column_privilege('authenticated','public.island_study_runs','content_revision','INSERT') or has_column_privilege('authenticated','public.island_study_runs','content_revision','UPDATE') then raise exception 'client may forge revision';end if;
 if has_table_privilege('authenticated','lexorune_private.phase_revision_keys','SELECT') or has_table_privilege('anon','lexorune_private.phase_revision_keys','SELECT') then raise exception 'key bank exposed';end if;
 if (select count(*) from lexorune_private.phase_revision_keys)<>182 then raise exception 'candidate import incomplete';end if;
 if exists(select 1 from (select target_locale,mode,count(*) as n,min(ordinal) as first,max(ordinal) as last from lexorune_private.phase_revision_keys group by target_locale,mode) s where first<>0 or last<>n-1 or n<>case when target_locale like 'en-%' then case when mode='practice' then 35 else 7 end else case when mode='practice' then 30 else 6 end end) then raise exception 'wrong candidate bank size or order';end if;
 if (select count(distinct (target_locale,mode)) from lexorune_private.phase_revision_keys)<>12 then raise exception 'missing variant or mode';end if;
 if exists(select 1 from lexorune_private.phase_revision_keys c join lexorune_private.locale_activity_keys l using(target_locale,phase_id,route_version,mode,step_id)) then raise exception 'candidate reuses historical step identity';end if;
 begin
  insert into lexorune_private.phase_revision_keys values('en-GB','island.greet','0.1.0','missing-revision','practice',0,'fixture.discover.hello','hello','discover','["continue"]');
  raise exception 'missing revision accepted';
 exception when foreign_key_violation then null;end;
 begin
  insert into lexorune_private.phase_revision_keys values('en-GB','island.greet','0.1.0','greet-core-candidate-1','practice',0,'fixture.other.hello','hello','discover','["continue"]');
  raise exception 'duplicate ordinal accepted';
 exception when unique_violation then null;end;
end $$;
rollback;
