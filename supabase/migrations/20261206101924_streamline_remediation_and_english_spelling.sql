alter table lexorune_private.island_minor_spelling add column language text not null default 'es' check(language in ('en','es'));
insert into lexorune_private.island_minor_spelling(entered,canonical,language) values ('helo','hello','en'),
('helllo','hello','en'),
('goodmorning','good morning','en'),
('goodby','goodbye','en'),
('thankyou','thank you','en'),
('pleaes','please','en'),
('excuseme','excuse me','en'),
('myname is ana','my name is ana','en'),
('whats your name','what''s your name','en'),
('im fine','i''m fine','en'),
('im tired','i''m tired','en'),
('im lost','i''m lost','en'),
('i dont understand','i don''t understand','en'),
('i need watter','i need water','en'),
('where is the staion','where is the station','en'),
('thank you verymuch','thank you very much','en');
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
 select curriculum_version into v_version from public.curriculum_worlds where id='island';
 new.target_locale:=v_locale;new.route_version:=v_version;
 select count(*) into new.total from lexorune_private.locale_activity_keys where phase_id=new.phase_id and mode=new.mode and target_locale=v_locale and route_version=v_version;
 if new.activity_policy='adaptive-v1' and new.mode='practice' and new.phase_id not in ('island.book','island.boss') then
  -- All diagnostics first; follow with remedial blocks and independent listening opportunities.
  -- Diagnostics already reveal a model after a wrong answer; follow with repeat/choose/recall remediation and listening.
  select array_agg(q.ordinal order by q.segment,q.ordinal) into new.activity_order from (
   select k.ordinal,0 as segment from lexorune_private.locale_activity_keys k where k.phase_id=new.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_version and k.kind='recall'
   union all
   select k.ordinal,case when k.kind='listen' then 2 else 1 end from lexorune_private.locale_activity_keys k where k.phase_id=new.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_version and k.kind<>'discover'
  ) q;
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
 if v_run.completed_at is not null or v_run.target_locale<>v_locale or not exists(select 1 from public.curriculum_worlds w where w.id='island' and w.curriculum_version=v_run.route_version) or v_run.cursor<>new.ordinal or not exists(select 1 from public.lexorune_locale_route(v_adventure) r where r.phase_id=v_run.phase_id and r.state in ('available','approved')) then raise exception 'stale or unavailable activity' using errcode='22023';end if;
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

