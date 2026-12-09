-- Candidate history is scoped independently; old v2 readers still see only legacy.
create function lexorune_revision_api.greeting_history_v1(p_adventure_id uuid,p_target_locale text,p_contract text)
returns table(id uuid,phase_id text,mode text,step_id text,result text,feedback_note text,created_at timestamptz,grammar_error text,content_revision text)
language sql stable security definer set search_path='' as $$
 select r.id,s.phase_id,s.mode,r.step_id,r.result,r.feedback_note,r.created_at,r.grammar_error,s.content_revision
 from public.island_study_receipts r join public.island_study_runs s on s.id=r.run_id and s.user_id=r.user_id
 join public.adventures a on a.id=s.adventure_id and a.user_id=s.user_id
 where p_contract='greeting-revision-v1' and a.id=p_adventure_id and a.user_id=auth.uid() and a.target_locale=p_target_locale and s.target_locale=p_target_locale and s.phase_id='island.greet' and s.route_version='0.1.0' and s.content_revision='greet-core-candidate-1'
$$;
revoke all on function lexorune_revision_api.greeting_history_v1(uuid,text,text) from public,anon,authenticated;
grant execute on function lexorune_revision_api.greeting_history_v1(uuid,text,text) to authenticated;
create function public.lexorune_greeting_history_v1(p_adventure_id uuid,p_target_locale text,p_contract text)
returns table(id uuid,phase_id text,mode text,step_id text,result text,feedback_note text,created_at timestamptz,grammar_error text,content_revision text)
language sql stable security invoker set search_path='' as $$
 select * from lexorune_revision_api.greeting_history_v1(p_adventure_id,p_target_locale,p_contract)
$$;
revoke all on function public.lexorune_greeting_history_v1(uuid,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_greeting_history_v1(uuid,text,text) to authenticated;
