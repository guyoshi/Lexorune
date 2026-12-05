-- Session exchange, independent of AI or transport. No external report can approve a phase.
create table public.ai_exchange_preferences(
 adventure_id uuid primary key,user_id uuid not null default auth.uid(),
 transport text not null default 'manual' check(transport in ('manual','mcp','drive','github')),
 interest text check(interest in ('games','films','travel','nature','food','sport','reading')),
 interest_detail text check(interest_detail in ('fantasy','adventure','strategy','cities','parks','local_food','team_sport','stories')),
 share_interest boolean not null default false,
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 check(interest_detail is null or (interest is not null and case interest when 'games' then interest_detail in ('fantasy','adventure','strategy') when 'films' then interest_detail in ('fantasy','adventure') when 'travel' then interest_detail in ('cities','parks','local_food') when 'nature' then interest_detail='parks' when 'food' then interest_detail='local_food' when 'sport' then interest_detail='team_sport' when 'reading' then interest_detail in ('fantasy','stories') else false end)),
 check(not share_interest or interest is not null)
);
alter table public.ai_exchange_preferences enable row level security;
revoke all on public.ai_exchange_preferences from public,anon,authenticated;
grant select,insert,update,delete on public.ai_exchange_preferences to authenticated;
create policy "owner exchange preferences" on public.ai_exchange_preferences for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

create table public.ai_session_requests(
 id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid(),
 adventure_id uuid not null,run_id uuid not null unique,phase_id text not null,target_locale text not null,route_version text not null,
 created_at timestamptz not null default now(), objectives jsonb not null,
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(run_id,user_id) references public.island_study_runs(id,user_id) on delete cascade,
 unique(id,user_id)
);
alter table public.ai_session_requests enable row level security;
revoke all on public.ai_session_requests from public,anon,authenticated;
grant select on public.ai_session_requests to authenticated;
grant insert(run_id,adventure_id) on public.ai_session_requests to authenticated;
create policy "owner session requests" on public.ai_session_requests for select to authenticated using ((select auth.uid())=user_id);
create policy "owner prepares session requests" on public.ai_session_requests for insert to authenticated with check ((select auth.uid())=user_id);
create function lexorune_private.prepare_ai_session() returns trigger language plpgsql security definer set search_path='' as $$
declare s record;v_locale text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=new.adventure_id and user_id=auth.uid() for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into s from public.island_study_runs where id=new.run_id and user_id=auth.uid() and adventure_id=new.adventure_id and completed_at is not null and mode='practice';
 if not found or s.target_locale<>v_locale or not exists(select 1 from public.curriculum_worlds where id='island' and curriculum_version=s.route_version) then raise exception 'completed practice required' using errcode='42501';end if;
 new.phase_id:=s.phase_id;new.target_locale:=s.target_locale;new.route_version:=s.route_version;
 select jsonb_agg(step_id order by ordinal) into new.objectives from lexorune_private.locale_activity_keys where target_locale=s.target_locale and route_version=s.route_version and phase_id=s.phase_id and mode='practice' and kind='recall';
 if new.objectives is null then raise exception 'no objectives' using errcode='22023';end if;
 return new;
end $$;
revoke all on function lexorune_private.prepare_ai_session() from public,anon,authenticated;
create trigger prepare_ai_session before insert on public.ai_session_requests for each row execute function lexorune_private.prepare_ai_session();

create table public.ai_session_reports(
 request_id uuid not null,user_id uuid not null default auth.uid(),revision integer not null check(revision between 1 and 20),
 payload jsonb not null,created_at timestamptz not null default now(),primary key(request_id,revision),
 foreign key(request_id,user_id) references public.ai_session_requests(id,user_id) on delete cascade
);
alter table public.ai_session_reports enable row level security;
revoke all on public.ai_session_reports from public,anon,authenticated;
grant select on public.ai_session_reports to authenticated;
grant insert(request_id,revision,payload) on public.ai_session_reports to authenticated;
create policy "owner reads session reports" on public.ai_session_reports for select to authenticated using ((select auth.uid())=user_id);
create policy "owner submits session reports" on public.ai_session_reports for insert to authenticated with check ((select auth.uid())=user_id);
create function lexorune_private.validate_ai_session_report() returns trigger language plpgsql security definer set search_path='' as $$
declare req record; prev record; v_locale text; k text; v jsonb;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select * into req from public.ai_session_requests where id=new.request_id and user_id=auth.uid() for update;
 if not found then raise exception 'request unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=req.adventure_id and user_id=auth.uid();
 if not found or v_locale<>req.target_locale or not exists(select 1 from public.curriculum_worlds where id='island' and curriculum_version=req.route_version) then raise exception 'stale context' using errcode='42501';end if;
 select * into prev from public.ai_session_reports where request_id=req.id order by revision desc limit 1;
 if found and (prev.payload->>'status'='completed' or new.revision<>prev.revision+1) then raise exception 'stale report' using errcode='22023';end if;
 if not found and new.revision<>1 then raise exception 'bad revision' using errcode='22023';end if;
 if jsonb_typeof(new.payload) is distinct from 'object' or octet_length(new.payload::text)>12000 then raise exception 'bad payload' using errcode='22023';end if;
 if (select count(*) from jsonb_object_keys(new.payload))<>7 or not coalesce(new.payload->>'protocol_version'='2.0' and new.payload->>'request_id'=req.id::text and new.payload->>'target_locale'=req.target_locale and new.payload->>'route_version'=req.route_version and new.payload->'revision'=to_jsonb(new.revision) and new.payload->>'status' in ('partial','completed') and jsonb_typeof(new.payload->'observations')='object',false) then raise exception 'bad envelope' using errcode='22023';end if;
 if (select count(*) from jsonb_object_keys(new.payload->'observations'))<>jsonb_array_length(req.objectives) then raise exception 'incomplete observations' using errcode='22023';end if;
 for k in select jsonb_array_elements_text(req.objectives) loop
  v:=new.payload->'observations'->k;
  if jsonb_typeof(v) is distinct from 'string' or not coalesce(v#>>'{}' in ('observed','needs_practice','avoided','not_observed'),false) then raise exception 'invalid observation' using errcode='22023';end if;
 end loop;
 return new;
end $$;
revoke all on function lexorune_private.validate_ai_session_report() from public,anon,authenticated;
create trigger validate_ai_session_report before insert on public.ai_session_reports for each row execute function lexorune_private.validate_ai_session_report();
