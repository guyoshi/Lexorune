-- Interface locale is the only explanation locale. Retain the old column for backwards-compatible clients.
alter table public.adventures drop constraint distinct_instruction_language;
create schema if not exists lexorune_private;
revoke all on schema lexorune_private from public,anon,authenticated;
grant usage on schema lexorune_private to authenticated;

create table lexorune_private.flp_requests (
 id uuid primary key default gen_random_uuid(),
 adventure_id uuid not null,
 user_id uuid not null,
 kind text not null check(kind in ('conversation_report','lesson_pack')),
 revision integer not null default 1,
 context jsonb not null,
 status text not null default 'open' check(status in ('open','completed','superseded')),
 report jsonb,
 created_at timestamptz not null default now(),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table lexorune_private.flp_requests enable row level security;
revoke all on lexorune_private.flp_requests from public,anon,authenticated;
create unique index flp_one_open on lexorune_private.flp_requests(adventure_id,kind) where status='open';

create function lexorune_private.flp_context(p_adventure uuid,p_owner uuid) returns jsonb
language sql stable set search_path='' as $$
 select jsonb_build_object('target_locale',a.target_locale,'support_locale',case when p.interface_locale='en-GB' then 'en-GB' else 'pt-BR' end,
 'goal',a.goal,'self_reported_level',a.self_reported_level,'native_language',p.native_language,
 'known_languages',p.known_languages,'practice_revision',coalesce(c.revision,0),
 'practice_cursor',coalesce(c.snapshot->'cursor','0'::jsonb))
 from public.adventures a join public.profiles p on p.user_id=a.user_id
 left join public.practice_checkpoints c on c.adventure_id=a.id and c.phase_id='island.greet'
 where a.id=p_adventure and a.user_id=p_owner and p.onboarding_complete
$$;
revoke all on function lexorune_private.flp_context(uuid,uuid) from public,anon,authenticated;

create function lexorune_private.flp_public(r lexorune_private.flp_requests) returns jsonb
language sql immutable set search_path='' as $$
 select jsonb_build_object('request_id',r.id,'adventure_id',r.adventure_id,'type',r.kind,'base_revision',r.revision,
 'protocol_version','1.0','curriculum_version','0.1.0','context',r.context,'status',r.status,'report',r.report)
$$;
revoke all on function lexorune_private.flp_public(lexorune_private.flp_requests) from public,anon,authenticated;

create function lexorune_private.flp_start(p_adventure uuid,p_kind text,p_restart boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); ctx jsonb; r lexorune_private.flp_requests;
begin
 if u is null or p_kind is null or p_kind not in ('conversation_report','lesson_pack') then raise exception 'invalid request'; end if;
 perform 1 from public.adventures where id=p_adventure and user_id=u for update;
 if not found then raise exception 'adventure unavailable'; end if;
 ctx:=lexorune_private.flp_context(p_adventure,u);
 if ctx is null then raise exception 'profile unavailable'; end if;
 select * into r from lexorune_private.flp_requests where adventure_id=p_adventure and user_id=u and kind=p_kind and status='open' for update;
 if found then
  if r.context=ctx and not p_restart then return lexorune_private.flp_public(r); end if;
  update lexorune_private.flp_requests set status='superseded' where id=r.id;
 elsif not p_restart then
  select * into r from lexorune_private.flp_requests where adventure_id=p_adventure and user_id=u and kind=p_kind and status='completed' and context=ctx order by created_at desc limit 1;
  if found then return lexorune_private.flp_public(r); end if;
 end if;
 insert into lexorune_private.flp_requests(adventure_id,user_id,kind,context) values(p_adventure,u,p_kind,ctx) returning * into r;
 return lexorune_private.flp_public(r);
end $$;

create function lexorune_private.flp_import(p_adventure uuid,p_report jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r lexorune_private.flp_requests; v jsonb; ctx jsonb;
begin
 if u is null or jsonb_typeof(p_report) is distinct from 'object' or octet_length(p_report::text)>16000 then raise exception 'invalid report'; end if;
 if (select count(*) from jsonb_object_keys(p_report))<>8 or not (p_report ?& array['protocol_version','curriculum_version','request_id','adventure_id','type','base_revision','status','results']) then raise exception 'invalid envelope'; end if;
 if p_report->'protocol_version' is distinct from '"1.0"'::jsonb or p_report->'curriculum_version' is distinct from '"0.1.0"'::jsonb or p_report->'adventure_id' is distinct from to_jsonb(p_adventure::text) or jsonb_typeof(p_report->'request_id') is distinct from 'string' then raise exception 'invalid identifiers'; end if;
 perform 1 from public.adventures where id=p_adventure and user_id=u for update;
 if not found then raise exception 'adventure unavailable'; end if;
 select * into r from lexorune_private.flp_requests where id::text=p_report->>'request_id' and adventure_id=p_adventure and user_id=u for update;
 if not found then raise exception 'request unavailable'; end if;
 ctx:=lexorune_private.flp_context(p_adventure,u);
 if r.context is distinct from ctx or r.status='superseded' then raise exception 'stale request'; end if;
 if r.report=p_report then return lexorune_private.flp_public(r); end if;
 if r.status<>'open' or p_report->'base_revision' is distinct from to_jsonb(r.revision) or p_report->'type' is distinct from to_jsonb(r.kind) then raise exception 'stale or mismatched report'; end if;
 if p_report->'status' not in ('"partial"'::jsonb,'"completed"'::jsonb) or jsonb_typeof(p_report->'results') is distinct from 'object' then raise exception 'invalid result'; end if;
 v:=p_report->'results';
 if r.kind='conversation_report' then
  if (select count(*) from jsonb_object_keys(v))<>3 or not (v ?& array['hello','morning','goodbye']) then raise exception 'invalid evidence keys'; end if;
  if exists(select 1 from jsonb_each(v) e where e.value not in ('"observed"'::jsonb,'"needs_practice"'::jsonb,'"not_observed"'::jsonb)) then raise exception 'invalid evidence value'; end if;
 else
  if (select count(*) from jsonb_object_keys(v))<>2 or not (v ?& array['scenario','focus']) or p_report->>'status'<>'completed' then raise exception 'invalid lesson pack'; end if;
  if v->'scenario' not in ('"hotel"'::jsonb,'"airport"'::jsonb,'"cafe"'::jsonb,'"workplace"'::jsonb,'"classroom"'::jsonb,'"community"'::jsonb) or v->'focus' not in ('"hello"'::jsonb,'"morning"'::jsonb,'"goodbye"'::jsonb,'"name"'::jsonb) then raise exception 'invalid personalisation slot'; end if;
 end if;
 update lexorune_private.flp_requests set report=p_report,revision=revision+1,status=case when p_report->>'status'='completed' then 'completed' else 'open' end where id=r.id returning * into r;
 return lexorune_private.flp_public(r);
end $$;

revoke all on function lexorune_private.flp_start(uuid,text,boolean),lexorune_private.flp_import(uuid,jsonb) from public,anon,authenticated;
grant execute on function lexorune_private.flp_start(uuid,text,boolean),lexorune_private.flp_import(uuid,jsonb) to authenticated;
create function public.flp_start(p_adventure uuid,p_kind text,p_restart boolean default false) returns jsonb
language sql security invoker set search_path='' as $$select lexorune_private.flp_start(p_adventure,p_kind,p_restart)$$;
create function public.flp_import(p_adventure uuid,p_report jsonb) returns jsonb
language sql security invoker set search_path='' as $$select lexorune_private.flp_import(p_adventure,p_report)$$;
revoke all on function public.flp_start(uuid,text,boolean),public.flp_import(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.flp_start(uuid,text,boolean),public.flp_import(uuid,jsonb) to authenticated;
comment on table lexorune_private.flp_requests is 'External AI reports are unverified observations, not authoritative mastery, unlock or payment evidence.';
