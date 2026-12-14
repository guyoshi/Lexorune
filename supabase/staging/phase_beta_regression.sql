-- Synthetic data in disposable database only; exact phase/Guardian authority exercised.
do $$ begin if current_database()<>'lexorune_greeting_fixture' then raise exception 'disposable database required';end if;end $$;
begin;
insert into public.curriculum_worlds values('village',true,'0.1.0');
insert into public.curriculum_phases select 'island.'||v from unnest(array['courtesy','name','repair','state','identify','have','need','location','help','book','boss']) v;
insert into public.curriculum_phases values('village.identity');
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options)
select 'en-GB','island.'||v,'island','0.1.0',n,true,case when v='boss' then '[["island.greet"],["island.courtesy"],["island.name"],["island.repair"],["island.state"],["island.identify"],["island.have"],["island.need"],["island.location"],["island.help"],["island.book"]]'::jsonb else '[]'::jsonb end,'["fixture"]'::jsonb
from unnest(array['greet','courtesy','name','repair','state','identify','have','need','location','help','book','boss']) with ordinality t(v,n);
insert into public.curriculum_locale_phases values('en-GB','village.identity','village','0.1.0',1,true,'[["island.boss"]]','["fixture"]');
insert into public.world_teaching_packs values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island','en-GB','0.1.0',1),('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','village','en-GB','0.1.0',1);
insert into public.world_pack_approvals select * from public.world_teaching_packs;
update public.guardian_assessment_contracts set enabled=true where content_revision='island-guardian-audio-v2';
set local role service_role;
do $$ declare a uuid:='d1000000-0000-4000-8000-000000000001';u uuid:='d2000000-0000-4000-8000-000000000001';begin
 if public.lexorune_phase_beta_ready(a,u,'en-GB','island.greet') then raise exception 'unpractised phase eligible';end if;
 if public.lexorune_guardian_eligible_v2(a,u,'en-GB') then raise exception 'unfinished island eligible';end if;
end $$;
reset role;
-- Minimal server-owned practice state, not an actual learning claim.
insert into public.island_revised_learning(adventure_id,user_id,target_locale,lesson_id,state)
values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','en-GB','island.greet',
'{"runs":[{"id":"fixture-run","mode":"practice","phase_id":"island.greet","target_locale":"en-GB","route_version":"0.1.0","content_revision":"greet-reference-preview-3","completed_at":"2026-12-13T00:00:00Z","cursor":1,"total":1}],"receipts":[{"run_id":"fixture-run"}]}'::jsonb);
set local role service_role;
do $$ declare
 a uuid:='d1000000-0000-4000-8000-000000000001';u uuid:='d2000000-0000-4000-8000-000000000001';other uuid:='d2000000-0000-4000-8000-000000000002';
 r uuid;q uuid:=gen_random_uuid();tasks jsonb:='[{"step":"s","modality":"speaking"},{"step":"l","modality":"listening"},{"step":"r","modality":"reading"},{"step":"w","modality":"writing"}]';
begin
 if not public.lexorune_phase_beta_ready(a,u,'en-GB','island.greet') or public.lexorune_phase_beta_ready(a,other,'en-GB','island.greet') then raise exception 'phase ownership or preparation';end if;
 if public.lexorune_phase_beta_begin(a,u,'en-GB','island.greet','retention',repeat('a',64),tasks) is not null then raise exception 'early retention';end if;
 r:=public.lexorune_phase_beta_begin(a,u,'en-GB','island.greet','transfer',repeat('a',64),tasks);
 if r is null or public.lexorune_phase_beta_begin(a,u,'en-GB','island.greet','transfer',repeat('a',64),tasks) is distinct from r then raise exception 'begin/resume';end if;
 if public.lexorune_phase_beta_commit(r,u,0,'s','correct','server_audio',q) or public.lexorune_phase_beta_commit(r,other,0,'s','unassessed','self_report',null) or public.lexorune_phase_beta_commit(r,u,1,'l','correct','server_audio',null) then raise exception 'forged/misordered receipt';end if;
 if not public.lexorune_phase_beta_commit(r,u,0,'s','unassessed','self_report',null) then raise exception 'skip';end if;
 if public.lexorune_phase_beta_commit(r,u,1,'l','correct','server_audio',null) then raise exception 'undelivered audio';end if;
 if not public.lexorune_phase_beta_deliver(r,u,1) or not public.lexorune_phase_beta_commit(r,u,1,'l','correct','server_audio',null) or not public.lexorune_phase_beta_commit(r,u,2,'r','correct','server_text',null) or not public.lexorune_phase_beta_commit(r,u,3,'w','correct','server_text',null) then raise exception 'failed run completion';end if;
 if not exists(select 1 from public.island_phase_beta_runs where id=r and passed=false) then raise exception 'skip passed';end if;
 r:=public.lexorune_phase_beta_begin(a,u,'en-GB','island.greet','transfer',repeat('a',64),tasks);
 if r is null or public.lexorune_phase_beta_reserve(r,u,q,0,1000)<>'reserved' then raise exception 'speech reservation';end if;
 if public.lexorune_phase_beta_commit(r,u,0,'s','correct','server_audio',q) then raise exception 'unsettled speech accepted';end if;
 update public.island_phase_beta_audio_attempts set status='correct' where request_id=q;
 if not public.lexorune_phase_beta_commit(r,u,0,'s','correct','server_audio',q) or not public.lexorune_phase_beta_deliver(r,u,1) or not public.lexorune_phase_beta_commit(r,u,1,'l','correct','server_audio',null) or not public.lexorune_phase_beta_commit(r,u,2,'r','correct','server_text',null) or not public.lexorune_phase_beta_commit(r,u,3,'w','correct','server_text',null) then raise exception 'complete phase';end if;
 if not exists(select 1 from public.island_phase_beta_runs where id=r and passed=true) or public.lexorune_phase_beta_begin(a,u,'en-GB','island.greet','retention',repeat('a',64),tasks) is not null then raise exception 'approval/24h';end if;
end $$;
reset role;
do $$ begin if not exists(select 1 from public.locale_phase_approvals where phase_id='island.greet' and retained_at is null) then raise exception 'canonical approval missing';end if;end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
do $$ begin
 if has_function_privilege(current_user,'public.lexorune_phase_beta_commit(uuid,uuid,integer,text,text,text,uuid)','execute') or has_table_privilege(current_user,'public.island_phase_beta_runs','select') then raise exception 'client authority';end if;
 begin insert into public.island_study_runs(adventure_id,phase_id,mode) values('d1000000-0000-4000-8000-000000000001','island.greet','transfer');raise exception 'legacy challenge accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version)
select 'd1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001',phase_id,'en-GB','0.1.0' from public.curriculum_locale_phases where world_id='island' and phase_id not in ('island.greet','island.boss','island.book');
set local role service_role;
do $$ begin if public.lexorune_guardian_eligible_v2('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','en-GB') then raise exception 'missing book accepted';end if;end $$;
reset role;
insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version) values('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','island.book','en-GB','0.1.0');
set local role service_role;
do $$ declare a uuid:='d1000000-0000-4000-8000-000000000001';u uuid:='d2000000-0000-4000-8000-000000000001';r uuid;j jsonb;i integer;begin
 if not public.lexorune_guardian_eligible_v2(a,u,'en-GB') then raise exception 'written boss still required';end if;
 r:=public.lexorune_guardian_begin_v2(a,u,'en-GB');if r is null then raise exception 'guardian start';end if;
 for i in 0..12 loop
 if i in (0,1,2,3,4,5,7,8,9) then insert into public.guardian_audio_deliveries(run_id,ordinal) values(r,i);end if;
 j:=public.lexorune_guardian_commit_v2(r,u,i,'correct',case when i in (0,1,2,3,4,5,7,8,9) then 'server_audio' else 'server_text' end);
 end loop;
 if j->>'rescued'<>'true' then raise exception 'guardian finalization %',j;end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','d2000000-0000-4000-8000-000000000001',true);
do $$ declare a uuid:='d1000000-0000-4000-8000-000000000001';begin
 if not exists(select 1 from public.lexorune_locale_route(a) where phase_id='island.boss' and state='approved') or not exists(select 1 from public.lexorune_locale_route(a) where phase_id='village.identity' and state='available') then raise exception 'rescue not projected';end if;
 if exists(select 1 from public.locale_phase_approvals where phase_id='island.boss') then raise exception 'fabricated written approval';end if;
end $$;
reset role;
rollback;
do $$ begin if exists(select 1 from public.island_phase_beta_runs) or exists(select 1 from public.guardian_rescues) then raise exception 'fixture did not roll back';end if;end $$;
