-- Applied in Lexorune as migration 20261209110955; canonical version is in supabase/migrations.
-- Keep village disabled until authenticated gates and curriculum are validated.
CREATE OR REPLACE FUNCTION public.lexorune_locale_route(p_adventure_id uuid)
 RETURNS TABLE(phase_id text, display_order integer, requirement_groups jsonb, state text)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select r.phase_id,r.display_order,r.requirement_groups,case
 when not w.enabled or not r.released then 'preparing'
 when not exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision where p.adventure_id=ad.id and p.world_id=r.world_id and p.target_locale=ad.target_locale and p.curriculum_version=r.route_version) then 'locked'
 when r.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released)=12 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=ad.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.target_locale=ad.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.target_locale=ad.target_locale and a.phase_id='island.boss' and a.route_version='0.1.0')) then 'locked'
 when r.world_id<>'village' and exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=r.world_id and not exists(select 1 from public.world_approvals wa where wa.adventure_id=ad.id and wa.world_id=prior.id and wa.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
  select 1 from jsonb_array_elements_text(g.group_value) m(member_id) join public.locale_phase_approvals a on a.adventure_id=ad.id and a.phase_id=m.member_id and a.target_locale=ad.target_locale and a.route_version=r.route_version)) then 'locked'
 when exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.phase_id=r.phase_id and a.target_locale=ad.target_locale and a.route_version=r.route_version) then 'approved'
 else 'available' end
 from public.adventures ad join public.curriculum_locale_phases r on r.target_locale=ad.target_locale join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version
 where w.enabled and ad.id=p_adventure_id and ad.user_id=(select auth.uid()) order by r.display_order;
$function$;

CREATE OR REPLACE FUNCTION public.lexorune_prepare_pack_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() or new.world_id not in ('island','village') then raise exception 'request unavailable' using errcode='42501';end if;
 select a.target_locale,w.curriculum_version into new.target_locale,new.curriculum_version
 from public.adventures a cross join public.curriculum_worlds w where a.id=new.adventure_id and a.user_id=auth.uid() and w.id=new.world_id and w.enabled for update of a;
 if not found then raise exception 'request unavailable' using errcode='42501';end if;
 if new.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released)=12 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=new.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=new.adventure_id and a.target_locale=new.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=new.adventure_id and a.target_locale=new.target_locale and a.phase_id='island.boss' and a.route_version='0.1.0')) then raise exception 'island checkpoint required' using errcode='42501';end if;
 new.template_version:=1;new.created_at:=clock_timestamp();return new;
end $function$;

CREATE OR REPLACE FUNCTION lexorune_private.validate_teaching_pack()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare req record;v_route record;v_slot jsonb;v_latest uuid;v_locale text;v_count integer;v_version text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select * into req from public.world_pack_requests where id=new.request_id and user_id=auth.uid();
 if not found or req.world_id not in ('island','village') then raise exception 'request unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=req.adventure_id and user_id=auth.uid() for update;
 if not found or v_locale<>req.target_locale then raise exception 'stale locale' using errcode='42501';end if;
 if req.world_id='village' and not ((select count(*) from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=req.target_locale and i.route_version='0.1.0' and i.released)=12 and not exists(select 1 from public.curriculum_locale_phases i where i.world_id='island' and i.target_locale=req.target_locale and i.route_version='0.1.0' and i.released and not exists(select 1 from public.locale_phase_approvals a where a.adventure_id=req.adventure_id and a.target_locale=req.target_locale and a.phase_id=i.phase_id and a.route_version=i.route_version)) and exists(select 1 from public.locale_phase_approvals a where a.adventure_id=req.adventure_id and a.target_locale=req.target_locale and a.phase_id='island.boss' and a.route_version='0.1.0')) then raise exception 'island checkpoint required' using errcode='42501';end if;
 select curriculum_version into v_version from public.curriculum_worlds where id=req.world_id and enabled;
 if not found or v_version<>req.curriculum_version then raise exception 'stale version' using errcode='42501';end if;
 select id into v_latest from public.world_pack_requests where adventure_id=req.adventure_id and user_id=auth.uid() and world_id=req.world_id and target_locale=req.target_locale and curriculum_version=req.curriculum_version order by created_at desc,id desc limit 1;
 if v_latest is distinct from req.id then raise exception 'superseded request' using errcode='22023';end if;
 if jsonb_typeof(new.slots) is distinct from 'object' or octet_length(new.slots::text)>16000 then raise exception 'bad pack' using errcode='22023';end if;
 select count(*) into v_count from public.curriculum_locale_phases where target_locale=req.target_locale and world_id=req.world_id and route_version=req.curriculum_version;
 if v_count=0 or (select count(*) from jsonb_object_keys(new.slots))<>v_count then raise exception 'incomplete pack' using errcode='22023';end if;
 for v_route in select * from public.curriculum_locale_phases where target_locale=req.target_locale and world_id=req.world_id and route_version=req.curriculum_version loop
  v_slot:=new.slots->v_route.phase_id;
  if jsonb_typeof(v_slot) is distinct from 'object' then raise exception 'missing slot' using errcode='22023';end if;
  if (select count(*) from jsonb_object_keys(v_slot))<>2 or jsonb_typeof(v_slot->'context') is distinct from 'string' or jsonb_typeof(v_slot->'phrase') is distinct from 'string' or not coalesce(v_slot->>'context' in ('community','travel','work','study','daily_life','culture'),false) or not (v_route.phrase_options ? (v_slot->>'phrase')) then raise exception 'invalid teaching slot' using errcode='22023';end if;
 end loop;
 new.adventure_id:=req.adventure_id;new.world_id:=req.world_id;new.target_locale:=req.target_locale;new.curriculum_version:=req.curriculum_version;new.pack_revision:=1;
 insert into public.world_pack_approvals(adventure_id,user_id,world_id,curriculum_version,target_locale,pack_revision)
 values(new.adventure_id,new.user_id,new.world_id,new.curriculum_version,new.target_locale,1);
 return new;
end $function$;

CREATE OR REPLACE FUNCTION lexorune_private.start_island_run()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_locale text;v_version text;v_transfer timestamptz;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=new.adventure_id and user_id=auth.uid() for update;
 if not found or not exists(select 1 from public.lexorune_locale_route(new.adventure_id) r where r.phase_id=new.phase_id and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 select r.route_version into v_version from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.enabled and w.curriculum_version=r.route_version where r.phase_id=new.phase_id and r.target_locale=v_locale and r.released;
 if not found then raise exception 'phase unavailable' using errcode='42501';end if;
 if new.phase_id like 'village.%' then new.activity_policy:='fixed-v1';new.activity_order:=null;end if;
 new.target_locale:=v_locale;new.route_version:=v_version;
 select count(*) into new.total from lexorune_private.locale_activity_keys where phase_id=new.phase_id and mode=new.mode and target_locale=v_locale and route_version=v_version;
 if new.activity_policy='adaptive-v1' and new.mode='practice' and new.phase_id not in ('island.book','island.boss') then
  -- Teach each authored chunk before recognition and independent recall. Retain the adaptive spelling policy.
  select array_agg(k.ordinal order by case when k.kind in ('discover','repeat') then 0 when k.kind='listen' then 1 when k.kind='choose' then 2 else 3 end,k.ordinal)
    into new.activity_order from lexorune_private.locale_activity_keys k
    where k.phase_id=new.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_version;
  new.total:=cardinality(new.activity_order);
 end if;
 if new.total=0 then raise exception 'mode unavailable' using errcode='22023';end if;
 if new.mode='transfer' and not exists(select 1 from public.island_study_runs where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version and mode='practice' and completed_at is not null) then raise exception 'practice required' using errcode='42501';end if;
 if new.mode='retention' then
 select transfer_at into v_transfer from public.locale_phase_approvals where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version;
 if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;
 end if;
 return new;
end $function$;

CREATE OR REPLACE FUNCTION lexorune_private.grade_island_receipt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_run record;v_key record;v_answer text;v_locale text;v_adventure uuid;v_correct integer;v_pass boolean;v_actual integer;v_order integer[];v_total integer;v_chunk text;v_correction text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select adventure_id into v_adventure from public.island_study_runs where id=new.run_id and user_id=auth.uid();
 if not found then raise exception 'run unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=v_adventure and user_id=auth.uid() for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into v_run from public.island_study_runs where id=new.run_id and user_id=auth.uid() for update;
 if v_run.completed_at is not null or v_run.target_locale<>v_locale or not exists(select 1 from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.enabled and w.curriculum_version=r.route_version where r.phase_id=v_run.phase_id and r.target_locale=v_run.target_locale and r.route_version=v_run.route_version and r.released) or v_run.cursor<>new.ordinal or not exists(select 1 from public.lexorune_locale_route(v_adventure) r where r.phase_id=v_run.phase_id and r.state in ('available','approved')) then raise exception 'stale or unavailable activity' using errcode='22023';end if;
 v_order:=v_run.activity_order;v_total:=v_run.total;
 v_actual:=case when v_order is not null then v_order[new.ordinal+1] else new.ordinal end;
 select * into v_key from lexorune_private.locale_activity_keys where phase_id=v_run.phase_id and mode=v_run.mode and ordinal=v_actual and step_id=new.step_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
 if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid activity' using errcode='22023';end if;
 if v_key.kind in ('discover','repeat') then
  if new.answer not in ('continue','skip') then raise exception 'invalid self report' using errcode='22023';end if;
  new.result:='ungraded';
 else
  v_answer:=btrim(regexp_replace(regexp_replace(lower(replace(replace(normalize(new.answer,NFC),'’',''''),'‘','''')),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
  if v_answer='' then raise exception 'empty answer' using errcode='22023';end if;
  new.result:=case when v_key.answers ? v_answer then 'correct' else 'incorrect' end;
  if new.result='incorrect' and v_run.activity_policy='adaptive-v1' and v_key.kind='recall' then
   -- Explicit approved full-expression pairs only. No global removal of accents, no edit distance.
   select canonical into v_correction from lexorune_private.island_minor_spelling where language=left(v_locale,2) and entered=v_answer and v_key.answers ? canonical order by canonical limit 1;
   if found then new.result:='correct';new.feedback_note:='spelling';new.corrected_form:=v_correction;end if;
  end if;
  new.grammar_error:=null;
  if new.result='incorrect' and v_key.kind='recall' then
   select error_kind into new.grammar_error from lexorune_private.island_grammar_patterns
    where language=left(v_locale,2) and chunk_id=split_part(v_key.step_id,'.',4) and entered=v_answer;
  end if;
  -- Teach first; targeted remediation after the first unsuccessful recall, at most two chunks per run.
  -- Append existing authored bank ordinals only. Never change transfer/retention or approvals.
  if v_run.mode='practice' and v_run.activity_policy='adaptive-v1' and v_order is not null
    and v_run.phase_id not in ('island.book','island.boss') and v_key.kind='recall' and new.result='incorrect'
    and not exists(select 1 from public.island_study_receipts where run_id=v_run.id and step_id=new.step_id)
    and v_total+3 <= 6+(select count(*) from lexorune_private.locale_activity_keys where phase_id=v_run.phase_id and mode='practice' and target_locale=v_locale and route_version=v_run.route_version)
    and (select count(*) from unnest(v_order) n where n=v_actual)=1 then
   v_chunk:=split_part(v_key.step_id,'.',4);
   v_order:=v_order||array(select k.ordinal from lexorune_private.locale_activity_keys k where k.phase_id=v_run.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_run.route_version and split_part(k.step_id,'.',4)=v_chunk and k.kind in ('repeat','choose','recall') order by case k.kind when 'repeat' then 0 when 'choose' then 1 else 2 end);
   v_total:=cardinality(v_order);
  end if;
  if v_order is not null and v_key.kind='recall' and new.result='correct'
    and not exists(select 1 from public.island_study_receipts where run_id=v_run.id and step_id=new.step_id) then
    -- First recall = diagnostic. Skip only later redundant presentations/choices/recall of this same chunk, not listening.
    v_chunk:=split_part(v_key.step_id,'.',4);
    select array_agg(x.ordinal order by x.pos) into v_order from unnest(v_order) with ordinality as x(ordinal,pos)
      join lexorune_private.locale_activity_keys k on k.phase_id=v_run.phase_id and k.mode=v_run.mode and k.target_locale=v_locale and k.route_version=v_run.route_version and k.ordinal=x.ordinal
      where x.pos<=new.ordinal+1 or k.kind='listen' or split_part(k.step_id,'.',4)<>v_chunk;
    v_total:=cardinality(v_order);
  end if;
 end if;
 if new.result<>'incorrect' then new.grammar_error:=null;end if;
 new.answer:=null;v_correct:=v_run.correct+case when new.result='correct' then 1 else 0 end;
 if v_run.cursor+1=v_total then
  v_pass:=v_run.mode<>'practice' and v_correct=v_total;
  update public.island_study_runs set cursor=v_total,total=v_total,activity_order=v_order,correct=v_correct,completed_at=now(),passed=v_pass where id=v_run.id;
  if v_pass and v_run.mode='transfer' then
   insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version) values(v_run.adventure_id,v_run.user_id,v_run.phase_id,v_run.target_locale,v_run.route_version) on conflict do nothing;
  elsif v_pass and v_run.mode='retention' then
   update public.locale_phase_approvals set retained_at=now() where adventure_id=v_run.adventure_id and phase_id=v_run.phase_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
  end if;
 else update public.island_study_runs set cursor=v_run.cursor+1,total=v_total,activity_order=v_order,correct=v_correct where id=v_run.id;end if;
 return new;
end $function$;
