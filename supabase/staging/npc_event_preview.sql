-- Rollback-only PostgreSQL fixture. No production migration or REST endpoint.
do $$ begin if current_database()<>'lexorune_greeting_fixture' then raise exception 'disposable database required';end if;end $$;
create table lexorune_private.npc_preview_rules(
 revision integer not null,node_id text not null,rule jsonb not null,primary key(revision,node_id)
);
create table lexorune_private.npc_preview_events(
 adventure_id uuid not null,user_id uuid not null,target_locale text not null,catalogue_revision integer not null,
 seq integer not null check(seq>0),request_id uuid not null,node_id text not null,choice_id text,expected_revision integer not null check(expected_revision>=0),
 primary key(adventure_id,target_locale,catalogue_revision,seq),
 unique(adventure_id,target_locale,catalogue_revision,request_id),
 unique(adventure_id,target_locale,catalogue_revision,node_id),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(catalogue_revision,node_id) references lexorune_private.npc_preview_rules(revision,node_id)
);
alter table lexorune_private.npc_preview_rules enable row level security;
alter table lexorune_private.npc_preview_events enable row level security;
revoke all on lexorune_private.npc_preview_rules,lexorune_private.npc_preview_events from public,anon,authenticated;
-- Internal scope checker: owner, actual adventure locale, current catalogue and server rescue.
create function lexorune_private.npc_preview_scope(p_adventure uuid,p_catalogue integer,p_lock boolean)
returns table(loc text,residents text[]) language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();v_loc text;v_res text[];
begin
 if uid is null then raise exception 'not authorized' using errcode='42501';end if;
 if p_lock then select a.target_locale into v_loc from public.adventures a where a.id=p_adventure and a.user_id=uid for update;
 else select a.target_locale into v_loc from public.adventures a where a.id=p_adventure and a.user_id=uid;end if;
 if not found then raise exception 'not authorized' using errcode='42501';end if;
 select array_agg(distinct r.resident_id) into v_res from public.lexorune_guardian_rescues_preview(p_adventure) r where r.target_locale=v_loc;
 if not coalesce('rabbit'=any(v_res),false) then raise exception 'preview locked' using errcode='42501';end if;
 if p_catalogue is null or p_catalogue is distinct from (select max(r.revision) from lexorune_private.npc_preview_rules r) then raise exception 'catalogue mismatch' using errcode='22023';end if;
 return query select v_loc,v_res;
end $$;
-- Only node/choice IDs and optimistic revision cross the boundary. Never trust a client snapshot.
create function lexorune_private.npc_preview_append(p_adventure uuid,p_catalogue integer,p_expected integer,p_request uuid,p_node text,p_choice text default null)
returns table(status text,revision integer) language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();v_loc text;v_res text[];v_rule jsonb;v_choice jsonb;old_event lexorune_private.npc_preview_events%rowtype;cur integer;needs_choice boolean;
begin
 if p_request is null or p_expected is null or p_expected<0 or p_node is null or length(p_node)>140 or length(coalesce(p_choice,''))>64 then raise exception 'invalid request' using errcode='22023';end if;
 select s.loc,s.residents into v_loc,v_res from lexorune_private.npc_preview_scope(p_adventure,p_catalogue,true) s;
 select coalesce(max(e.seq),0) into cur from lexorune_private.npc_preview_events e where e.adventure_id=p_adventure and e.target_locale=v_loc and e.catalogue_revision=p_catalogue;
 select e.* into old_event from lexorune_private.npc_preview_events e where e.adventure_id=p_adventure and e.target_locale=v_loc and e.catalogue_revision=p_catalogue and e.request_id=p_request;
 if found then
  if old_event.node_id is distinct from p_node or old_event.choice_id is distinct from p_choice or old_event.expected_revision is distinct from p_expected then raise exception 'request reuse' using errcode='22023';end if;
  return query select 'replay'::text,cur;return;
 end if;
 if p_expected<>cur then return query select 'conflict'::text,cur;return;end if;
 select r.rule into v_rule from lexorune_private.npc_preview_rules r where r.revision=p_catalogue and r.node_id=p_node;
 if not found then raise exception 'unknown node' using errcode='22023';end if;
 if exists(select 1 from jsonb_array_elements_text(v_rule->'residents') x(id) where not coalesce(x.id=any(v_res),false)) then raise exception 'resident unavailable' using errcode='42501';end if;
 if exists(select 1 from jsonb_array_elements_text(v_rule->'requires') x(id) where not exists(
  select 1 from public.locale_phase_approvals a join public.curriculum_locale_phases p on p.target_locale=a.target_locale and p.phase_id=a.phase_id and p.route_version=a.route_version join public.curriculum_worlds w on w.id=p.world_id and w.curriculum_version=p.route_version
  where a.adventure_id=p_adventure and a.user_id=uid and a.target_locale=v_loc and a.phase_id=x.id and p.released and w.enabled
 )) then raise exception 'evidence unavailable' using errcode='42501';end if;
 if exists(select 1 from jsonb_array_elements_text(v_rule->'after') x(id) where not exists(
  select 1 from lexorune_private.npc_preview_events e where e.adventure_id=p_adventure and e.target_locale=v_loc and e.catalogue_revision=p_catalogue and e.node_id=x.id
 )) then raise exception 'prerequisite unavailable' using errcode='42501';end if;
 if exists(select 1 from jsonb_array_elements(v_rule->'conditions') x(cond) where not exists(
  select 1 from lexorune_private.npc_preview_events e where e.adventure_id=p_adventure and e.target_locale=v_loc and e.catalogue_revision=p_catalogue and e.node_id=x.cond->>'sceneId' and e.choice_id=x.cond->>'choiceId'
 )) then raise exception 'branch unavailable' using errcode='42501';end if;
 needs_choice:=v_rule->>'kind'='suggest' or (v_rule->>'kind'='scene' and jsonb_array_length(v_rule->'choices')>0);
 if needs_choice then
  select x.opt into v_choice from jsonb_array_elements(v_rule->'choices') x(opt) where x.opt->>'id'=p_choice;
  if not found or exists(select 1 from jsonb_array_elements_text(v_choice->'requiresResidents') x(id) where not coalesce(x.id=any(v_res),false)) then raise exception 'choice unavailable' using errcode='22023';end if;
 elsif p_choice is not null then raise exception 'unexpected choice' using errcode='22023';end if;
 if v_rule->>'kind' in ('resolve','recall') and not exists(
 select 1 from lexorune_private.npc_preview_events e join lexorune_private.npc_preview_rules r on r.revision=e.catalogue_revision and r.node_id=e.node_id
 cross join lateral jsonb_array_elements(r.rule->'choices') x(opt)
 where e.adventure_id=p_adventure and e.target_locale=v_loc and e.catalogue_revision=p_catalogue and e.node_id=(v_rule->>'fact')||'.suggest' and e.choice_id=x.opt->>'id'
 and not exists(select 1 from jsonb_array_elements_text(x.opt->'requiresResidents') z(id) where not coalesce(z.id=any(v_res),false))
 ) then raise exception 'suggestion unavailable' using errcode='42501';end if;
 if exists(select 1 from lexorune_private.npc_preview_events e where e.adventure_id=p_adventure and e.target_locale=v_loc and e.catalogue_revision=p_catalogue and e.node_id=p_node) then return query select 'unchanged'::text,cur;return;end if;
 insert into lexorune_private.npc_preview_events(adventure_id,user_id,target_locale,catalogue_revision,seq,request_id,node_id,choice_id,expected_revision)
 values(p_adventure,uid,v_loc,p_catalogue,cur+1,p_request,p_node,p_choice,p_expected);
 return query select 'applied'::text,cur+1;
end $$;
create function lexorune_private.npc_preview_read(p_adventure uuid,p_catalogue integer)
returns table(seq integer,node_id text,choice_id text) language plpgsql security definer set search_path='' as $$
declare v_loc text;
begin
 select s.loc into v_loc from lexorune_private.npc_preview_scope(p_adventure,p_catalogue,false) s;
 return query select e.seq,e.node_id,e.choice_id from lexorune_private.npc_preview_events e where e.adventure_id=p_adventure and e.user_id=auth.uid() and e.target_locale=v_loc and e.catalogue_revision=p_catalogue order by e.seq;
end $$;
revoke all on function lexorune_private.npc_preview_scope(uuid,integer,boolean),lexorune_private.npc_preview_append(uuid,integer,integer,uuid,text,text),lexorune_private.npc_preview_read(uuid,integer) from public,anon,authenticated;
grant usage on schema lexorune_private to authenticated;
grant execute on function lexorune_private.npc_preview_append(uuid,integer,integer,uuid,text,text),lexorune_private.npc_preview_read(uuid,integer) to authenticated;
