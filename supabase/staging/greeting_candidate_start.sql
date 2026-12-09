 new.content_revision:='legacy-'||v_version;
 if new.phase_id='island.greet' and v_version='0.1.0'
   and exists(select 1 from lexorune_private.greeting_candidate_enrollment e where e.adventure_id=new.adventure_id)
   and exists(select 1 from lexorune_private.phase_content_revisions r where r.target_locale=v_locale and r.phase_id=new.phase_id and r.route_version=v_version and r.content_revision='greet-core-candidate-1' and r.enabled) then
  new.content_revision:='greet-core-candidate-1';
  new.activity_policy:='fixed-v1';new.activity_order:=null;
  select count(*) into new.total from lexorune_private.phase_revision_keys k
   where k.target_locale=v_locale and k.phase_id=new.phase_id and k.route_version=v_version and k.content_revision=new.content_revision and k.mode=new.mode;
  if new.total=0 then raise exception 'mode unavailable' using errcode='22023';end if;
  if new.mode='transfer' and not exists(select 1 from public.island_study_runs s where s.adventure_id=new.adventure_id and s.user_id=new.user_id and s.phase_id=new.phase_id and s.target_locale=v_locale and s.route_version=v_version and s.content_revision=new.content_revision and s.mode='practice' and s.completed_at is not null) then raise exception 'revision practice required' using errcode='42501';end if;
  if new.mode='retention' and not exists(select 1 from lexorune_private.phase_revision_evidence e where e.adventure_id=new.adventure_id and e.user_id=new.user_id and e.phase_id=new.phase_id and e.target_locale=v_locale and e.route_version=v_version and e.content_revision=new.content_revision and e.transfer_at<=now()-interval '24 hours') then raise exception 'revision retention not due' using errcode='42501';end if;
  return new;
 end if;
