-- Rollback-only prototype. This is not a migration or a production rollout.
-- The private enrollment represents a server-confirmed compatible client in this fixture.
create table lexorune_private.greeting_candidate_enrollment(
 adventure_id uuid primary key references public.adventures(id) on delete cascade
);
alter table lexorune_private.greeting_candidate_enrollment enable row level security;
revoke all on lexorune_private.greeting_candidate_enrollment from public,anon,authenticated;
create table lexorune_private.phase_revision_evidence(
 adventure_id uuid not null,user_id uuid not null,phase_id text not null,target_locale text not null,route_version text not null,content_revision text not null,
 transfer_run_id uuid not null,transfer_at timestamptz not null,granted_route_access boolean not null,
 retention_run_id uuid,retained_at timestamptz,
 primary key(adventure_id,phase_id,target_locale,route_version,content_revision),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(target_locale,phase_id,route_version,content_revision) references lexorune_private.phase_content_revisions(target_locale,phase_id,route_version,content_revision),
 foreign key(transfer_run_id,user_id) references public.island_study_runs(id,user_id) on delete cascade,
 foreign key(retention_run_id,user_id) references public.island_study_runs(id,user_id) on delete cascade,
 check ((retention_run_id is null)=(retained_at is null)),
 check (retained_at is null or retained_at>=transfer_at+interval '24 hours')
);
alter table lexorune_private.phase_revision_evidence enable row level security;
revoke all on lexorune_private.phase_revision_evidence from public,anon,authenticated;
-- The new start/grade functions own the revision pin; remove only the prototype trigger.
drop trigger zz_stage_legacy_run_pin on public.island_study_runs;
-- CANDIDATE_ENGINE_FUNCTIONS
