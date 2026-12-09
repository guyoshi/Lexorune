 -- A route unlock awarded by the candidate must not masquerade as legacy transfer.
 if exists(select 1 from lexorune_private.phase_revision_evidence e where e.adventure_id=new.adventure_id and e.user_id=new.user_id and e.phase_id=new.phase_id and e.target_locale=v_locale and e.route_version=v_version and e.granted_route_access) then
  select min(s.completed_at) into v_transfer from public.island_study_runs s where s.adventure_id=new.adventure_id and s.user_id=new.user_id and s.phase_id=new.phase_id and s.target_locale=v_locale and s.route_version=v_version and s.content_revision='legacy-'||v_version and s.mode='transfer' and s.passed=true;
  if v_transfer is null or v_transfer>now()-interval '24 hours' then raise exception 'legacy retention not due' using errcode='42501';end if;
 end if;
