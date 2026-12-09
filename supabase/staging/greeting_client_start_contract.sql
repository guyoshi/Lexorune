-- Experimental rollback-only API. Private function executes least-privilege
-- operations; exposed invoker delegates to it. No client can write revision pins.
create schema lexorune_revision_api;
revoke all on schema lexorune_revision_api from public,anon,authenticated;
grant usage on schema lexorune_revision_api to authenticated;

-- Existing direct table access is strictly legacy. New sessions are visible via API.
alter policy "owner reads study runs" on public.island_study_runs
 using ((select auth.uid())=user_id and content_revision='legacy-'||route_version);
alter policy "owner creates study runs" on public.island_study_runs
 with check ((select auth.uid())=user_id and content_revision='legacy-'||route_version);
alter policy "owner reads study receipts" on public.island_study_receipts
 using ((select auth.uid())=user_id and exists(select 1 from public.island_study_runs s where s.id=run_id and s.user_id=(select auth.uid()) and s.content_revision='legacy-'||s.route_version));
alter policy "owner records study receipts" on public.island_study_receipts
 with check ((select auth.uid())=user_id and exists(select 1 from public.island_study_runs s where s.id=run_id and s.user_id=(select auth.uid()) and s.content_revision='legacy-'||s.route_version));

create function lexorune_revision_api.start_greeting_v1(p_adventure_id uuid,p_target_locale text,p_mode text,p_contract text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_locale text;v_run public.island_study_runs%rowtype;
begin
 if auth.uid() is null then raise exception 'not authorized' using errcode='42501';end if;
 if p_contract is distinct from 'greeting-revision-v1' or p_mode is null or p_mode not in ('practice','transfer','retention') then raise exception 'unsupported greeting contract' using errcode='22023';end if;
 select target_locale into v_locale from public.adventures where id=p_adventure_id and user_id=auth.uid() for update;
 if not found or p_target_locale is distinct from v_locale then raise exception 'adventure unavailable' using errcode='42501';end if;
 if not exists(select 1 from public.lexorune_locale_route(p_adventure_id) r where r.phase_id='island.greet' and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 -- Preserve and resume either revision if already open. The existing unique index
 -- and adventure row lock prevent competing starts from creating duplicate runs.
 select * into v_run from public.island_study_runs where adventure_id=p_adventure_id and user_id=auth.uid() and target_locale=v_locale and route_version='0.1.0' and phase_id='island.greet' and mode=p_mode and completed_at is null for update;
 if not found then
  insert into public.island_study_runs(adventure_id,user_id,phase_id,mode,content_revision)
   values(p_adventure_id,auth.uid(),'island.greet',p_mode,'greet-core-candidate-1') returning * into v_run;
 end if;
 if v_run.content_revision not in ('legacy-0.1.0','greet-core-candidate-1') then raise exception 'unsupported pinned revision' using errcode='22023';end if;
 -- Explicit whitelist: no answers, private keys or profile data.
 return jsonb_build_object('id',v_run.id,'phase_id',v_run.phase_id,'mode',v_run.mode,'cursor',v_run.cursor,'total',v_run.total,'correct',v_run.correct,'completed_at',v_run.completed_at,'passed',v_run.passed,'target_locale',v_run.target_locale,'route_version',v_run.route_version,'content_revision',v_run.content_revision,'activity_policy',v_run.activity_policy,'activity_order',v_run.activity_order);
end $$;
revoke all on function lexorune_revision_api.start_greeting_v1(uuid,text,text,text) from public,anon,authenticated;
grant execute on function lexorune_revision_api.start_greeting_v1(uuid,text,text,text) to authenticated;
create function public.lexorune_start_greeting_v1(p_adventure_id uuid,p_target_locale text,p_mode text,p_contract text)
returns jsonb language sql security invoker set search_path='' as $$
 select lexorune_revision_api.start_greeting_v1(p_adventure_id,p_target_locale,p_mode,p_contract)
$$;
revoke all on function public.lexorune_start_greeting_v1(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.lexorune_start_greeting_v1(uuid,text,text,text) to authenticated;
