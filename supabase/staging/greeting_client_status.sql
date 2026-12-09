-- Staging status endpoint; no keys, profile or answer text. Legacy runs are
-- returned only when open so a compatible client can finish the interrupted run.
create function lexorune_revision_api.greeting_status_v1(p_adventure_id uuid,p_target_locale text,p_contract text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_enabled boolean;v_runs jsonb;v_evidence jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.adventures a where a.id=p_adventure_id and a.user_id=auth.uid() and a.target_locale=p_target_locale) then raise exception 'adventure unavailable' using errcode='42501';end if;
 if p_contract is distinct from 'greeting-revision-v1' then raise exception 'unsupported greeting contract' using errcode='22023';end if;
 if not exists(select 1 from public.lexorune_locale_route(p_adventure_id) r where r.phase_id='island.greet' and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 select exists(select 1 from lexorune_private.greeting_candidate_enrollment e join lexorune_private.phase_content_revisions c on c.phase_id='island.greet' and c.route_version='0.1.0' and c.target_locale=p_target_locale and c.content_revision='greet-core-candidate-1' and c.enabled where e.adventure_id=p_adventure_id) into v_enabled;
 select coalesce(jsonb_agg(lexorune_revision_api.greeting_run_metadata(s) order by s.created_at desc,s.id),'[]'::jsonb) into v_runs
 from public.island_study_runs s where s.adventure_id=p_adventure_id and s.user_id=auth.uid() and s.target_locale=p_target_locale and s.phase_id='island.greet' and s.route_version='0.1.0' and (s.content_revision='greet-core-candidate-1' or (s.content_revision='legacy-0.1.0' and s.completed_at is null));
 select jsonb_build_object('transfer_run_id',e.transfer_run_id,'transfer_at',e.transfer_at,'retention_run_id',e.retention_run_id,'retained_at',e.retained_at) into v_evidence from lexorune_private.phase_revision_evidence e where e.adventure_id=p_adventure_id and e.user_id=auth.uid() and e.target_locale=p_target_locale and e.phase_id='island.greet' and e.route_version='0.1.0' and e.content_revision='greet-core-candidate-1';
 return jsonb_build_object('enabled',v_enabled,'runs',v_runs,'revision_evidence',v_evidence);
end $$;
revoke all on function lexorune_revision_api.greeting_status_v1(uuid,text,text) from public,anon,authenticated;
grant execute on function lexorune_revision_api.greeting_status_v1(uuid,text,text) to authenticated;
create function public.lexorune_greeting_status_v1(p_adventure_id uuid,p_target_locale text,p_contract text)
returns jsonb language sql stable security invoker set search_path='' as $$
 select lexorune_revision_api.greeting_status_v1(p_adventure_id,p_target_locale,p_contract)
$$;
revoke all on function public.lexorune_greeting_status_v1(uuid,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_greeting_status_v1(uuid,text,text) to authenticated;
