 if v_run.content_revision='greet-core-candidate-1' then
  -- Pinned candidate runs may resume after enrollment is disabled.
  if v_run.phase_id<>'island.greet' or v_run.activity_policy<>'fixed-v1' or v_run.activity_order is not null then raise exception 'invalid revision run' using errcode='22023';end if;
  select * into v_key from lexorune_private.phase_revision_keys k where k.phase_id=v_run.phase_id and k.target_locale=v_run.target_locale and k.route_version=v_run.route_version and k.content_revision=v_run.content_revision and k.mode=v_run.mode and k.ordinal=new.ordinal and k.step_id=new.step_id;
  if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid revision activity' using errcode='22023';end if;
  new.feedback_note:=null;new.corrected_form:=null;new.grammar_error:=null;
  if v_key.kind in ('discover','repeat') then
   if new.answer not in ('continue','skip') then raise exception 'invalid self report' using errcode='22023';end if;
   new.result:='ungraded';
  else
   v_answer:=btrim(regexp_replace(regexp_replace(lower(replace(replace(normalize(new.answer,NFC),'’',''''),'‘','''')),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
   if v_answer='' then raise exception 'empty answer' using errcode='22023';end if;
   new.result:=case when v_key.answers ? v_answer then 'correct' else 'incorrect' end;
  end if;
  new.answer:=null;
  v_correct:=v_run.correct+case when new.result='correct' then 1 else 0 end;
  if v_run.cursor+1=v_run.total then
   v_pass:=v_run.mode<>'practice' and v_correct=v_run.total;
   update public.island_study_runs set cursor=v_run.total,correct=v_correct,completed_at=now(),passed=v_pass where id=v_run.id;
   if v_pass and v_run.mode='transfer' then
    -- The route approval is access only; never overwrite an old approval or its retention.
    insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version) values(v_run.adventure_id,v_run.user_id,v_run.phase_id,v_run.target_locale,v_run.route_version) on conflict do nothing returning true into v_granted;
    insert into lexorune_private.phase_revision_evidence(adventure_id,user_id,phase_id,target_locale,route_version,content_revision,transfer_run_id,transfer_at,granted_route_access) values(v_run.adventure_id,v_run.user_id,v_run.phase_id,v_run.target_locale,v_run.route_version,v_run.content_revision,v_run.id,now(),coalesce(v_granted,false)) on conflict do nothing;
   elsif v_pass and v_run.mode='retention' then
    update lexorune_private.phase_revision_evidence set retained_at=now(),retention_run_id=v_run.id
     where adventure_id=v_run.adventure_id and user_id=v_run.user_id and phase_id=v_run.phase_id and target_locale=v_run.target_locale and route_version=v_run.route_version and content_revision=v_run.content_revision and retained_at is null and transfer_at<=now()-interval '24 hours';
   end if;
  else update public.island_study_runs set cursor=v_run.cursor+1,correct=v_correct where id=v_run.id;end if;
  return new;
 end if;
 if v_run.content_revision<>'legacy-'||v_run.route_version then raise exception 'unknown pinned revision' using errcode='22023';end if;
