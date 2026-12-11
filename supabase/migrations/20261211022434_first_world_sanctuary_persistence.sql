-- First-world Lexovila: private, server-authorized fictional dialogue history. No synthetic rescue.
create table lexorune_private.sanctuary_rabbit_rules (
 catalogue_revision integer not null check(catalogue_revision=2), node_id text not null,
 requires text[] not null, after_nodes text[] not null, primary key(catalogue_revision,node_id)
);
insert into lexorune_private.sanctuary_rabbit_rules(catalogue_revision,node_id,requires,after_nodes) values
(2,'rabbit.hello',array['island.greet','island.name']::text[],array[]::text[]),
(2,'npc.rabbit.favorite_colour.reveal',array['city.shopping']::text[],array[]::text[]),
(2,'npc.rabbit.favorite_food.reveal',array['city.menu']::text[],array[]::text[]),
(2,'npc.rabbit.favorite_hobby.reveal',array['forest.likes']::text[],array[]::text[]),
(2,'npc.rabbit.favorite_place.reveal',array['forest.likes','island.location']::text[],array[]::text[]),
(2,'npc.rabbit.personality.reveal',array['village.description']::text[],array[]::text[]),
(2,'npc.rabbit.personal_story.reveal',array['mountains.story']::text[],array[]::text[]),
(2,'npc.rabbit.closest_friend.reveal',array['village.people','forest.likes']::text[],array[]::text[]),
(2,'rabbit.village.count',array['village.home','village.alphabet']::text[],array['rabbit.hello']::text[]),
(2,'rabbit.forest.map',array['forest.likes','island.identify']::text[],array['rabbit.hello']::text[]);
create table lexorune_private.sanctuary_rabbit_events (
 adventure_id uuid not null references public.adventures(id) on delete cascade,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 target_locale text not null, catalogue_revision integer not null,
 seq integer not null check(seq>0), request_id uuid not null, node_id text not null, expected_revision integer not null check(expected_revision>=0),
 primary key(adventure_id,target_locale,catalogue_revision,seq),
 unique(adventure_id,target_locale,catalogue_revision,request_id),
 unique(adventure_id,target_locale,catalogue_revision,node_id),
 foreign key(catalogue_revision,node_id) references lexorune_private.sanctuary_rabbit_rules(catalogue_revision,node_id)
);
create table lexorune_private.sanctuary_rabbit_visits (
 adventure_id uuid not null references public.adventures(id) on delete cascade,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 target_locale text not null, intro_seen boolean not null default false,
 primary key(adventure_id,target_locale)
);
alter table lexorune_private.sanctuary_rabbit_rules enable row level security;
alter table lexorune_private.sanctuary_rabbit_events enable row level security;
alter table lexorune_private.sanctuary_rabbit_visits enable row level security;
revoke all on lexorune_private.sanctuary_rabbit_rules,lexorune_private.sanctuary_rabbit_events,lexorune_private.sanctuary_rabbit_visits from public,anon,authenticated;
create function lexorune_private.sanctuary_rabbit_scope(p_adventure uuid,p_catalogue integer,p_lock boolean)
returns text language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();loc text;
begin
 if uid is null or p_catalogue is distinct from 2 then raise exception 'not authorized' using errcode='42501';end if;
 if p_lock then select a.target_locale into loc from public.adventures a where a.id=p_adventure and a.user_id=uid for update;
 else select a.target_locale into loc from public.adventures a where a.id=p_adventure and a.user_id=uid;end if;
 if loc is null or not exists(select 1 from public.guardian_rescues r where r.adventure_id=p_adventure and r.user_id=uid and r.target_locale=loc and r.world_id='island' and r.resident_id='rabbit') then raise exception 'sanctuary locked' using errcode='42501';end if;
 return loc;
end $$;
create function lexorune_private.sanctuary_rabbit_read(p_adventure uuid,p_catalogue integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare loc text;result jsonb;
begin
 loc:=lexorune_private.sanctuary_rabbit_scope(p_adventure,p_catalogue,false);
 select jsonb_build_object('adventureId',p_adventure,'locale',loc,'catalogueRevision',p_catalogue,
 'events',coalesce((select jsonb_agg(jsonb_build_object('seq',e.seq,'nodeId',e.node_id,'choiceId',null) order by e.seq) from lexorune_private.sanctuary_rabbit_events e where e.adventure_id=p_adventure and e.user_id=auth.uid() and e.target_locale=loc and e.catalogue_revision=p_catalogue),'[]'::jsonb),
 'introSeen',coalesce((select v.intro_seen from lexorune_private.sanctuary_rabbit_visits v where v.adventure_id=p_adventure and v.user_id=auth.uid() and v.target_locale=loc),false)) into result;
 return result;
end $$;
create function lexorune_private.sanctuary_rabbit_append(p_adventure uuid,p_catalogue integer,p_expected integer,p_request uuid,p_node text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare loc text;uid uuid:=auth.uid();cur integer;old lexorune_private.sanctuary_rabbit_events%rowtype;rule lexorune_private.sanctuary_rabbit_rules%rowtype;
begin
 if p_expected is null or p_expected<0 or p_request is null or p_node is null or length(p_node)>140 then raise exception 'invalid request' using errcode='22023';end if;
 loc:=lexorune_private.sanctuary_rabbit_scope(p_adventure,p_catalogue,true);
 select coalesce(max(e.seq),0) into cur from lexorune_private.sanctuary_rabbit_events e where e.adventure_id=p_adventure and e.target_locale=loc and e.catalogue_revision=p_catalogue;
 select e.* into old from lexorune_private.sanctuary_rabbit_events e where e.adventure_id=p_adventure and e.target_locale=loc and e.catalogue_revision=p_catalogue and e.request_id=p_request;
 if found then
 if old.node_id is distinct from p_node or old.expected_revision is distinct from p_expected then raise exception 'request reuse' using errcode='22023';end if;
 return jsonb_build_object('status','replay','revision',cur);end if;
 if p_expected<>cur then return jsonb_build_object('status','conflict','revision',cur);end if;
 select r.* into rule from lexorune_private.sanctuary_rabbit_rules r where r.catalogue_revision=p_catalogue and r.node_id=p_node;
 if not found then raise exception 'unknown node' using errcode='22023';end if;
 if exists(select 1 from unnest(rule.requires) x(id) where not exists(
 select 1 from public.locale_phase_approvals a join public.curriculum_locale_phases p on p.target_locale=a.target_locale and p.phase_id=a.phase_id and p.route_version=a.route_version join public.curriculum_worlds w on w.id=p.world_id and w.curriculum_version=p.route_version
 where a.adventure_id=p_adventure and a.user_id=uid and a.target_locale=loc and a.phase_id=x.id and p.released and w.enabled
 )) then raise exception 'evidence unavailable' using errcode='42501';end if;
 if exists(select 1 from unnest(rule.after_nodes) x(id) where not exists(select 1 from lexorune_private.sanctuary_rabbit_events e where e.adventure_id=p_adventure and e.target_locale=loc and e.catalogue_revision=p_catalogue and e.node_id=x.id)) then raise exception 'prerequisite unavailable' using errcode='42501';end if;
 if exists(select 1 from lexorune_private.sanctuary_rabbit_events e where e.adventure_id=p_adventure and e.target_locale=loc and e.catalogue_revision=p_catalogue and e.node_id=p_node) then return jsonb_build_object('status','unchanged','revision',cur);end if;
 insert into lexorune_private.sanctuary_rabbit_events(adventure_id,user_id,target_locale,catalogue_revision,seq,request_id,node_id,expected_revision) values(p_adventure,uid,loc,p_catalogue,cur+1,p_request,p_node,p_expected);
 return jsonb_build_object('status','applied','revision',cur+1);
end $$;
create function lexorune_private.sanctuary_rabbit_intro(p_adventure uuid,p_catalogue integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare loc text;
begin
 loc:=lexorune_private.sanctuary_rabbit_scope(p_adventure,p_catalogue,true);
 insert into lexorune_private.sanctuary_rabbit_visits(adventure_id,user_id,target_locale,intro_seen) values(p_adventure,auth.uid(),loc,true)
 on conflict(adventure_id,target_locale) do update set intro_seen=true where sanctuary_rabbit_visits.user_id=auth.uid();
 return true;
end $$;
revoke all on function lexorune_private.sanctuary_rabbit_scope(uuid,integer,boolean),lexorune_private.sanctuary_rabbit_read(uuid,integer),lexorune_private.sanctuary_rabbit_append(uuid,integer,integer,uuid,text),lexorune_private.sanctuary_rabbit_intro(uuid,integer) from public,anon,authenticated;
grant execute on function lexorune_private.sanctuary_rabbit_read(uuid,integer),lexorune_private.sanctuary_rabbit_append(uuid,integer,integer,uuid,text),lexorune_private.sanctuary_rabbit_intro(uuid,integer) to authenticated;
create function public.lexorune_sanctuary_read_v1(p_adventure uuid,p_catalogue integer) returns jsonb language sql security invoker set search_path='' as $$select lexorune_private.sanctuary_rabbit_read(p_adventure,p_catalogue)$$;
create function public.lexorune_sanctuary_append_v1(p_adventure uuid,p_catalogue integer,p_expected integer,p_request uuid,p_node text) returns jsonb language sql security invoker set search_path='' as $$select lexorune_private.sanctuary_rabbit_append(p_adventure,p_catalogue,p_expected,p_request,p_node)$$;
create function public.lexorune_sanctuary_intro_v1(p_adventure uuid,p_catalogue integer) returns boolean language sql security invoker set search_path='' as $$select lexorune_private.sanctuary_rabbit_intro(p_adventure,p_catalogue)$$;
revoke all on function public.lexorune_sanctuary_read_v1(uuid,integer),public.lexorune_sanctuary_append_v1(uuid,integer,integer,uuid,text),public.lexorune_sanctuary_intro_v1(uuid,integer) from public,anon,authenticated;
grant execute on function public.lexorune_sanctuary_read_v1(uuid,integer),public.lexorune_sanctuary_append_v1(uuid,integer,integer,uuid,text),public.lexorune_sanctuary_intro_v1(uuid,integer) to authenticated;

