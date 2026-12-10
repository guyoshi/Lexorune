-- Disposable fixture only. Do not copy to migrations or apply in production.
-- A future release must bind the approved independent Guardian contract to a server-owned
-- revision/route and explicit activation. Legacy route below is a synthetic fixture only.
create table public.guardian_rescue_preview_contracts(
 world_id text not null, phase_id text not null, resident_id text not null,
 target_locale text not null, route_version text not null,
 enabled boolean not null default false,
 primary key(world_id,target_locale,route_version),
 unique(phase_id,target_locale,route_version)
);
alter table public.guardian_rescue_preview_contracts enable row level security;
revoke all on public.guardian_rescue_preview_contracts from public,anon,authenticated;
grant select on public.guardian_rescue_preview_contracts to authenticated;
create policy guardian_preview_read_contract on public.guardian_rescue_preview_contracts
 for select to authenticated using (enabled);
insert into public.guardian_rescue_preview_contracts(world_id,phase_id,resident_id,target_locale,route_version)
 select 'island','island.boss','rabbit',v,'0.1.0' from unnest(array['en-GB','en-US','es-ES','es-MX']) v;
-- A read-only idempotent projection, no client write and no fake progress.
-- All approval/run/ownership conditions are checked using actual RLS-protected rows.
create function public.lexorune_guardian_rescues_preview(p_adventure_id uuid)
returns table(world_id text,resident_id text,target_locale text,rescued_at timestamptz)
language sql stable security invoker set search_path='' as $$
 select c.world_id,c.resident_id,a.target_locale,min(a.transfer_at)
 from public.locale_phase_approvals a
 join public.guardian_rescue_preview_contracts c on c.phase_id=a.phase_id and c.target_locale=a.target_locale and c.route_version=a.route_version and c.enabled
 where a.adventure_id=p_adventure_id and a.user_id=(select auth.uid())
 and exists(select 1 from public.island_study_runs r where r.adventure_id=a.adventure_id and r.user_id=a.user_id
 and r.phase_id=a.phase_id and r.target_locale=a.target_locale and r.route_version=a.route_version
 and r.mode='transfer' and r.passed is true and r.completed_at is not null)
 group by c.world_id,c.resident_id,a.target_locale;
$$;
revoke all on function public.lexorune_guardian_rescues_preview(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_rescues_preview(uuid) to authenticated;
