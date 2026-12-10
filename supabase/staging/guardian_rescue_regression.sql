-- After greeting disposable fixture setup. No production data. Rollback all changes.
do $$ begin if current_database()<>'lexorune_greeting_fixture' then raise exception 'disposable guardian database required';end if;end $$;
begin;
\ir guardian_rescue_preview.sql
-- The shared disposable greeting fixture seeds only island.greet; add a synthetic boss route here.
insert into public.curriculum_phases(id) values('island.boss');
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options)
select v,'island.boss','island','0.1.0',12,true,'[]'::jsonb,'["fixture"]'::jsonb from unnest(array['en-GB','en-US','es-ES','es-MX']) v;
-- Synthetic approved learner. This is a fixture, not evidence of real competency.
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version)
values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.boss','en-GB','0.1.0');
set local role authenticated;
select set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
do $$ begin
 if exists(select 1 from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001')) then raise exception 'disabled preview returned rescue'; end if;
 begin
  update public.guardian_rescue_preview_contracts set enabled=true;
  raise exception 'client enabled rescue';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.guardian_rescue_preview_contracts set enabled=true where target_locale='en-GB';
set local role authenticated;
do $$ begin
 if exists(select 1 from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001')) then raise exception 'approval without completed transfer returned rescue';end if;
end $$;
reset role;
-- A failed completed transfer and a successful practice are not a successful transfer.
alter table public.island_study_runs disable trigger user;
insert into public.island_study_runs(adventure_id,user_id,phase_id,target_locale,route_version,mode,cursor,total,correct,completed_at,passed) values
('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.boss','en-GB','0.1.0','transfer',7,7,1,now(),false),
('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.boss','en-GB','0.1.0','practice',7,7,7,now(),true);
alter table public.island_study_runs enable trigger user;
set local role authenticated;
do $$ begin if exists(select 1 from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001')) then raise exception 'failed transfer or practice gave rescue';end if;end $$;
reset role;
-- Create a synthetic passed transfer as privileged fixture, bypassing normal start trigger
-- only inside the rollback transaction; never run outside disposable PostgreSQL.
alter table public.island_study_runs disable trigger user;
insert into public.island_study_runs(adventure_id,user_id,phase_id,target_locale,route_version,mode,cursor,total,correct,completed_at,passed)
values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.boss','en-GB','0.1.0','transfer',7,7,7,now(),true),
('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.boss','en-GB','0.1.0','transfer',7,7,7,now(),true);
alter table public.island_study_runs enable trigger user;
set local role authenticated;
do $$ begin
 if (select count(*) from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001') where resident_id='rabbit' and target_locale='en-GB')<>1 then raise exception 'duplicate or missing rescue';end if;
 if (select count(*) from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001'))<>1 then raise exception 'idempotence failed';end if;
 perform set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001')) then raise exception 'cross-account rescue read';end if;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform * from public.lexorune_guardian_rescues_preview('d1000000-0000-4000-8000-000000000001'); raise exception 'anon rescue allowed'; exception when insufficient_privilege then null;end;
end $$;
reset role;
\ir npc_event_regression.sql
rollback;
