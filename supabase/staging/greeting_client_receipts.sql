-- Experimental API, executed only inside disposable rollback fixtures.
-- Submit is write-once. A lost response is recovered via receipt UUID + scope,
-- never by storing the raw answer or an answer-derived fingerprint.
create function lexorune_revision_api.greeting_run_metadata(p_run public.island_study_runs)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',p_run.id,'phase_id',p_run.phase_id,'mode',p_run.mode,'cursor',p_run.cursor,'total',p_run.total,'correct',p_run.correct,'completed_at',p_run.completed_at,'passed',p_run.passed,'target_locale',p_run.target_locale,'route_version',p_run.route_version,'content_revision',p_run.content_revision,'activity_policy',p_run.activity_policy,'activity_order',p_run.activity_order)
$$;
revoke all on function lexorune_revision_api.greeting_run_metadata(public.island_study_runs) from public,anon,authenticated;

create function lexorune_revision_api.greeting_receipt_metadata(p_receipt public.island_study_receipts)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',p_receipt.id,'run_id',p_receipt.run_id,'ordinal',p_receipt.ordinal,'step_id',p_receipt.step_id,'result',p_receipt.result,'feedback_note',p_receipt.feedback_note,'corrected_form',p_receipt.corrected_form,'grammar_error',p_receipt.grammar_error,'created_at',p_receipt.created_at)
$$;
revoke all on function lexorune_revision_api.greeting_receipt_metadata(public.island_study_receipts) from public,anon,authenticated;

create function lexorune_revision_api.greeting_owned_run(p_adventure uuid,p_locale text,p_run uuid,p_revision text,p_contract text)
returns public.island_study_runs language plpgsql security invoker set search_path='' as $$
declare v_run public.island_study_runs%rowtype;
begin
 if auth.uid() is null then raise exception 'not authorized' using errcode='42501';end if;
 if p_contract is distinct from 'greeting-revision-v1' or p_revision is null or p_revision not in ('legacy-0.1.0','greet-core-candidate-1') then raise exception 'unsupported greeting contract' using errcode='22023';end if;
 -- Preserve lock order used by existing start/grade: adventure first, run second.
 perform 1 from public.adventures a where a.id=p_adventure and a.user_id=auth.uid() and a.target_locale=p_locale for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into v_run from public.island_study_runs s where s.id=p_run and s.adventure_id=p_adventure and s.user_id=auth.uid() and s.target_locale=p_locale and s.phase_id='island.greet' and s.route_version='0.1.0' and s.content_revision=p_revision for update;
 if not found then raise exception 'run unavailable' using errcode='42501';end if;
 return v_run;
end $$;
revoke all on function lexorune_revision_api.greeting_owned_run(uuid,text,uuid,text,text) from public,anon,authenticated;

create function lexorune_revision_api.submit_greeting_v1(p_adventure_id uuid,p_target_locale text,p_run_id uuid,p_revision text,p_contract text,p_receipt_id uuid,p_ordinal integer,p_step_id text,p_answer text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_run public.island_study_runs%rowtype;v_receipt public.island_study_receipts%rowtype;
begin
 v_run:=lexorune_revision_api.greeting_owned_run(p_adventure_id,p_target_locale,p_run_id,p_revision,p_contract);
 if p_receipt_id is null or p_ordinal is null or p_ordinal<0 or p_step_id is null or length(p_step_id)>200 or p_answer is null or length(p_answer)>120 then raise exception 'invalid receipt request' using errcode='22023';end if;
 -- All duplicate write attempts are rejected. Recovery is a distinct read API.
 -- This avoids retaining a raw answer or a low-entropy answer fingerprint.
 if exists(select 1 from public.island_study_receipts r where r.id=p_receipt_id or (r.run_id=p_run_id and r.ordinal=p_ordinal)) then raise exception 'receipt already submitted; recover by id' using errcode='23505';end if;
 if v_run.completed_at is not null or v_run.cursor<>p_ordinal then raise exception 'stale activity' using errcode='22023';end if;
 insert into public.island_study_receipts(id,run_id,user_id,ordinal,step_id,answer) values(p_receipt_id,p_run_id,auth.uid(),p_ordinal,p_step_id,p_answer) returning * into v_receipt;
 select * into strict v_run from public.island_study_runs where id=p_run_id and user_id=auth.uid();
 return jsonb_build_object('receipt',lexorune_revision_api.greeting_receipt_metadata(v_receipt),'run',lexorune_revision_api.greeting_run_metadata(v_run));
end $$;
revoke all on function lexorune_revision_api.submit_greeting_v1(uuid,text,uuid,text,text,uuid,integer,text,text) from public,anon,authenticated;
grant execute on function lexorune_revision_api.submit_greeting_v1(uuid,text,uuid,text,text,uuid,integer,text,text) to authenticated;
create function public.lexorune_submit_greeting_v1(p_adventure_id uuid,p_target_locale text,p_run_id uuid,p_revision text,p_contract text,p_receipt_id uuid,p_ordinal integer,p_step_id text,p_answer text)
returns jsonb language sql security invoker set search_path='' as $$
 select lexorune_revision_api.submit_greeting_v1(p_adventure_id,p_target_locale,p_run_id,p_revision,p_contract,p_receipt_id,p_ordinal,p_step_id,p_answer)
$$;
revoke all on function public.lexorune_submit_greeting_v1(uuid,text,uuid,text,text,uuid,integer,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_submit_greeting_v1(uuid,text,uuid,text,text,uuid,integer,text,text) to authenticated;

create function lexorune_revision_api.get_greeting_receipt_v1(p_adventure_id uuid,p_target_locale text,p_run_id uuid,p_revision text,p_contract text,p_receipt_id uuid,p_ordinal integer,p_step_id text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_run public.island_study_runs%rowtype;v_receipt public.island_study_receipts%rowtype;
begin
 v_run:=lexorune_revision_api.greeting_owned_run(p_adventure_id,p_target_locale,p_run_id,p_revision,p_contract);
 select * into v_receipt from public.island_study_receipts r where r.id=p_receipt_id and r.run_id=p_run_id and r.user_id=auth.uid() and r.ordinal=p_ordinal and r.step_id=p_step_id;
 if not found then return null;end if;
 return jsonb_build_object('receipt',lexorune_revision_api.greeting_receipt_metadata(v_receipt),'run',lexorune_revision_api.greeting_run_metadata(v_run));
end $$;
revoke all on function lexorune_revision_api.get_greeting_receipt_v1(uuid,text,uuid,text,text,uuid,integer,text) from public,anon,authenticated;
grant execute on function lexorune_revision_api.get_greeting_receipt_v1(uuid,text,uuid,text,text,uuid,integer,text) to authenticated;
create function public.lexorune_get_greeting_receipt_v1(p_adventure_id uuid,p_target_locale text,p_run_id uuid,p_revision text,p_contract text,p_receipt_id uuid,p_ordinal integer,p_step_id text)
returns jsonb language sql security invoker set search_path='' as $$
 select lexorune_revision_api.get_greeting_receipt_v1(p_adventure_id,p_target_locale,p_run_id,p_revision,p_contract,p_receipt_id,p_ordinal,p_step_id)
$$;
revoke all on function public.lexorune_get_greeting_receipt_v1(uuid,text,uuid,text,text,uuid,integer,text) from public,anon,authenticated;
grant execute on function public.lexorune_get_greeting_receipt_v1(uuid,text,uuid,text,text,uuid,integer,text) to authenticated;

create function lexorune_revision_api.get_greeting_run_v1(p_adventure_id uuid,p_target_locale text,p_run_id uuid,p_revision text,p_contract text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_run public.island_study_runs%rowtype;v_receipts jsonb;v_evidence jsonb;
begin
 v_run:=lexorune_revision_api.greeting_owned_run(p_adventure_id,p_target_locale,p_run_id,p_revision,p_contract);
 select coalesce(jsonb_agg(lexorune_revision_api.greeting_receipt_metadata(r) order by r.ordinal),'[]'::jsonb) into v_receipts from public.island_study_receipts r where r.run_id=v_run.id and r.user_id=auth.uid();
 -- Return candidate evidence only for the pinned revision, never infer from access approvals.
 select jsonb_build_object('transfer_run_id',e.transfer_run_id,'transfer_at',e.transfer_at,'retention_run_id',e.retention_run_id,'retained_at',e.retained_at) into v_evidence
 from lexorune_private.phase_revision_evidence e where e.adventure_id=p_adventure_id and e.user_id=auth.uid() and e.target_locale=p_target_locale and e.route_version=v_run.route_version and e.phase_id=v_run.phase_id and e.content_revision=p_revision;
 return jsonb_build_object('run',lexorune_revision_api.greeting_run_metadata(v_run),'receipts',v_receipts,'revision_evidence',v_evidence);
end $$;
revoke all on function lexorune_revision_api.get_greeting_run_v1(uuid,text,uuid,text,text) from public,anon,authenticated;
grant execute on function lexorune_revision_api.get_greeting_run_v1(uuid,text,uuid,text,text) to authenticated;
create function public.lexorune_get_greeting_run_v1(p_adventure_id uuid,p_target_locale text,p_run_id uuid,p_revision text,p_contract text)
returns jsonb language sql security invoker set search_path='' as $$
 select lexorune_revision_api.get_greeting_run_v1(p_adventure_id,p_target_locale,p_run_id,p_revision,p_contract)
$$;
revoke all on function public.lexorune_get_greeting_run_v1(uuid,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_get_greeting_run_v1(uuid,text,uuid,text,text) to authenticated;
