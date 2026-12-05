-- Additive prerequisite groups: all mandatory edges AND at least one member of each alternative group.
-- No alternative is invented for the current curriculum.
create table public.phase_alternative_groups(
 phase_id text not null references public.curriculum_phases(id), group_id text not null check(length(group_id) between 1 and 80), primary key(phase_id,group_id)
);
create table public.phase_alternative_members(
 phase_id text not null, group_id text not null, prerequisite_id text not null references public.curriculum_phases(id),
 primary key(phase_id,group_id,prerequisite_id),
 foreign key(phase_id,group_id) references public.phase_alternative_groups(phase_id,group_id) on delete cascade,
 check(phase_id<>prerequisite_id)
);
create table public.world_prerequisites(
 world_id text not null references public.curriculum_worlds(id), prerequisite_id text not null references public.curriculum_worlds(id), primary key(world_id,prerequisite_id), check(world_id<>prerequisite_id)
);
insert into public.world_prerequisites(world_id,prerequisite_id) values
('village','island'),
('forest','village'),
('city','forest'),
('desert','city'),
('mountains','desert'),
('future','mountains'),
('ocean','future'),
('kingdom','ocean'),
('crossroads','kingdom'),
('ruins','crossroads'),
('harbour','ruins'),
('workshop','harbour'),
('debate','workshop'),
('observatory','debate'),
('library','observatory'),
('diplomacy','library'),
('atelier','diplomacy'),
('labyrinth','atelier'),
('constellations','labyrinth'),
('horizon','constellations');
alter table public.phase_alternative_groups enable row level security;
alter table public.phase_alternative_members enable row level security;
alter table public.world_prerequisites enable row level security;
revoke all on public.phase_alternative_groups,public.phase_alternative_members,public.world_prerequisites from public,anon,authenticated;
grant select on public.phase_alternative_groups,public.phase_alternative_members,public.world_prerequisites to authenticated;
create policy "read alternative groups" on public.phase_alternative_groups for select to authenticated using(true);
create policy "read alternative members" on public.phase_alternative_members for select to authenticated using(true);
create policy "read world prerequisites" on public.world_prerequisites for select to authenticated using(true);

-- Only trusted assessment and pack-validation services may eventually create these records.
-- No browser writes, no automatic approval of imported content, no writer introduced here.
create table public.world_approvals(
 adventure_id uuid not null,user_id uuid not null,world_id text not null references public.curriculum_worlds(id),
 curriculum_version text not null,evidence_version integer not null check(evidence_version>0),approved_at timestamptz not null default now(),
 primary key(adventure_id,world_id,curriculum_version),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
create table public.world_pack_approvals(
 adventure_id uuid not null,user_id uuid not null,world_id text not null references public.curriculum_worlds(id),
 curriculum_version text not null,target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 pack_revision integer not null check(pack_revision>0),validated_at timestamptz not null default now(),
 primary key(adventure_id,world_id,curriculum_version,target_locale),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.world_approvals enable row level security;
alter table public.world_pack_approvals enable row level security;
revoke all on public.world_approvals,public.world_pack_approvals from public,anon,authenticated;
grant select on public.world_approvals,public.world_pack_approvals to authenticated;
create policy "owner reads world approvals" on public.world_approvals for select to authenticated using ((select auth.uid())=user_id);
create policy "owner reads pack approvals" on public.world_pack_approvals for select to authenticated using ((select auth.uid())=user_id);
alter table public.curriculum_phases add column requires_pack boolean not null default true;
-- Keep the existing public prototype accessible; only this single legacy phase is exempt.
update public.curriculum_phases set requires_pack=false where id='island.greet';
create or replace function public.lexorune_phase_access(p_adventure_id uuid)
returns table(phase_id text,state text)
language sql stable security invoker set search_path=''
as $$
 select p.id,case when not w.enabled or not p.enabled then 'preparing'
 when exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=w.id and not exists(
  select 1 from public.world_approvals a where a.adventure_id=ad.id and a.world_id=e.prerequisite_id and a.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from public.phase_prerequisites e where e.phase_id=p.id and not exists(
  select 1 from public.phase_approvals a where a.adventure_id=ad.id and a.phase_id=e.prerequisite_id)) then 'locked'
 when exists(select 1 from public.phase_alternative_groups g where g.phase_id=p.id and not exists(
  select 1 from public.phase_alternative_members m join public.phase_approvals a on a.phase_id=m.prerequisite_id and a.adventure_id=ad.id
  where m.phase_id=g.phase_id and m.group_id=g.group_id)) then 'locked'
 when p.requires_pack and not exists(select 1 from public.world_pack_approvals a where a.adventure_id=ad.id and a.world_id=w.id and a.curriculum_version=w.curriculum_version and a.target_locale=ad.target_locale) then 'locked'
 when exists(select 1 from public.phase_approvals a where a.adventure_id=ad.id and a.phase_id=p.id) then 'approved'
 else 'available' end
 from public.curriculum_phases p join public.curriculum_worlds w on w.id=p.world_id
 join public.adventures ad on ad.id=p_adventure_id and ad.user_id=(select auth.uid());
$$;
revoke all on function public.lexorune_phase_access(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_phase_access(uuid) to authenticated;
comment on table public.world_pack_approvals is 'Trusted validator authorization for a complete approved pack; no writer or pack import in this migration. Never create from unvalidated JSON.';
comment on table public.phase_alternative_groups is 'AND across groups, OR within group; empty group blocks. Existing mandatory prerequisites remain AND.';
