-- Distinct, versioned lesson keys per target locale; future languages need not share exercises.
create table lexorune_private.locale_activity_keys(
 target_locale text not null,route_version text not null,phase_id text not null,mode text not null,ordinal integer not null,
 step_id text not null,kind text not null,answers jsonb not null,
 primary key(target_locale,route_version,phase_id,mode,ordinal),
 foreign key(target_locale,phase_id,route_version) references public.curriculum_locale_phases(target_locale,phase_id,route_version)
);
insert into lexorune_private.locale_activity_keys(target_locale,route_version,phase_id,mode,ordinal,step_id,kind,answers)
select r.target_locale,r.route_version,k.phase_id,k.mode,k.ordinal,k.step_id,k.kind,case when r.target_locale like 'es-%' then k.answers_es else k.answers_en end
from lexorune_private.island_activity_keys k join public.curriculum_locale_phases r on r.phase_id=k.phase_id and r.route_version='0.1.0';
alter table lexorune_private.locale_activity_keys enable row level security;
revoke all on lexorune_private.locale_activity_keys from public,anon,authenticated;
create or replace function lexorune_private.start_island_run() returns trigger language plpgsql security definer set search_path='' as $$
declare v_locale text;v_version text;v_transfer timestamptz;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=new.adventure_id and user_id=auth.uid() for update;
 if not found or not exists(select 1 from public.lexorune_locale_route(new.adventure_id) r where r.phase_id=new.phase_id and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 select curriculum_version into v_version from public.curriculum_worlds where id='island';
 new.target_locale:=v_locale;new.route_version:=v_version;
 select count(*) into new.total from lexorune_private.locale_activity_keys where phase_id=new.phase_id and mode=new.mode and target_locale=v_locale and route_version=v_version;
 if new.total=0 then raise exception 'mode unavailable' using errcode='22023';end if;
 if new.mode='transfer' and not exists(select 1 from public.island_study_runs where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version and mode='practice' and completed_at is not null) then raise exception 'practice required' using errcode='42501';end if;
 if new.mode='retention' then
 select transfer_at into v_transfer from public.locale_phase_approvals where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version;
 if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;
 end if;
 return new;
end $$;
create or replace function lexorune_private.grade_island_receipt() returns trigger language plpgsql security definer set search_path='' as $$
declare v_run record;v_key record;v_answer text;v_locale text;v_adventure uuid;v_correct integer;v_pass boolean;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select adventure_id into v_adventure from public.island_study_runs where id=new.run_id and user_id=auth.uid();
 if not found then raise exception 'run unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=v_adventure and user_id=auth.uid() for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into v_run from public.island_study_runs where id=new.run_id and user_id=auth.uid() for update;
 if v_run.completed_at is not null or v_run.target_locale<>v_locale or not exists(select 1 from public.curriculum_worlds w where w.id='island' and w.curriculum_version=v_run.route_version) or v_run.cursor<>new.ordinal or not exists(select 1 from public.lexorune_locale_route(v_adventure) r where r.phase_id=v_run.phase_id and r.state in ('available','approved')) then raise exception 'stale or unavailable activity' using errcode='22023';end if;
 select * into v_key from lexorune_private.locale_activity_keys where phase_id=v_run.phase_id and mode=v_run.mode and ordinal=new.ordinal and step_id=new.step_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
 if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid activity' using errcode='22023';end if;
 if v_key.kind in ('discover','repeat') then
  if new.answer not in ('continue','skip') then raise exception 'invalid self report' using errcode='22023';end if;
  new.result:='ungraded';
 else
  v_answer:=btrim(regexp_replace(regexp_replace(lower(replace(replace(normalize(new.answer,NFC),'’',''''),'‘','''')),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
  if v_answer='' then raise exception 'empty answer' using errcode='22023';end if;
  new.result:=case when v_key.answers ? v_answer then 'correct' else 'incorrect' end;
 end if;
 new.answer:=null;v_correct:=v_run.correct+case when new.result='correct' then 1 else 0 end;
 if v_run.cursor+1=v_run.total then
  v_pass:=v_run.mode<>'practice' and v_correct=v_run.total;
  update public.island_study_runs set cursor=v_run.total,correct=v_correct,completed_at=now(),passed=v_pass where id=v_run.id;
  if v_pass and v_run.mode='transfer' then
   insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version) values(v_run.adventure_id,v_run.user_id,v_run.phase_id,v_run.target_locale,v_run.route_version) on conflict do nothing;
  elsif v_pass and v_run.mode='retention' then
   update public.locale_phase_approvals set retained_at=now() where adventure_id=v_run.adventure_id and phase_id=v_run.phase_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
  end if;
 else update public.island_study_runs set cursor=v_run.cursor+1,correct=v_correct where id=v_run.id;end if;
 return new;
end $$;
-- Serialise creation and import of requests on the same adventure.
create or replace function public.lexorune_prepare_pack_request() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() or new.world_id<>'island' then raise exception 'request unavailable' using errcode='42501';end if;
 select a.target_locale,w.curriculum_version into new.target_locale,new.curriculum_version
 from public.adventures a cross join public.curriculum_worlds w where a.id=new.adventure_id and a.user_id=auth.uid() and w.id=new.world_id and w.enabled for update of a;
 if not found then raise exception 'request unavailable' using errcode='42501';end if;
 new.template_version:=1;new.created_at:=clock_timestamp();return new;
end $$;
revoke all on function public.lexorune_prepare_pack_request() from public,anon,authenticated;
