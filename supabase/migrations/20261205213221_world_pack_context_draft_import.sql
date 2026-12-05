-- Draft context pack only. A complete teaching pack requires authored lesson slots.
create table public.world_pack_requests(
 id uuid primary key default gen_random_uuid(), adventure_id uuid not null, user_id uuid not null default auth.uid(),
 world_id text not null references public.curriculum_worlds(id), curriculum_version text not null,
 target_locale text not null, template_version integer not null check(template_version=1),
 created_at timestamptz not null default now(), unique(id,user_id),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
create index world_pack_requests_owner_idx on public.world_pack_requests(user_id,adventure_id);
create table public.world_pack_context_drafts(
 request_id uuid primary key, user_id uuid not null default auth.uid(), slots jsonb not null,
 imported_at timestamptz not null default now(),
 foreign key(request_id,user_id) references public.world_pack_requests(id,user_id) on delete cascade
);
alter table public.world_pack_requests enable row level security;
alter table public.world_pack_context_drafts enable row level security;
revoke all on public.world_pack_requests,public.world_pack_context_drafts from public,anon,authenticated;
grant select on public.world_pack_requests,public.world_pack_context_drafts to authenticated;
grant insert(adventure_id,world_id) on public.world_pack_requests to authenticated;
grant insert(request_id,slots) on public.world_pack_context_drafts to authenticated;
create policy "owner reads pack requests" on public.world_pack_requests for select to authenticated using ((select auth.uid())=user_id);
create policy "owner creates pack requests" on public.world_pack_requests for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owner reads context drafts" on public.world_pack_context_drafts for select to authenticated using ((select auth.uid())=user_id);
create policy "owner imports context drafts" on public.world_pack_context_drafts for insert to authenticated with check ((select auth.uid())=user_id);
create function public.lexorune_prepare_pack_request() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() or new.world_id<>'island' then raise exception 'request unavailable' using errcode='42501';end if;
 select a.target_locale,w.curriculum_version into new.target_locale,new.curriculum_version
 from public.adventures a cross join public.curriculum_worlds w where a.id=new.adventure_id and a.user_id=auth.uid() and w.id=new.world_id and w.enabled;
 if not found then raise exception 'request unavailable' using errcode='42501';end if;
 new.template_version:=1;
 return new;
end $$;
revoke all on function public.lexorune_prepare_pack_request() from public,anon,authenticated;
create trigger prepare_pack_request before insert on public.world_pack_requests for each row execute function public.lexorune_prepare_pack_request();
create function public.lexorune_validate_context_draft() returns trigger language plpgsql security invoker set search_path='' as $$
declare req record; v_id text; v_value jsonb; v_expected text[]:=array['island.greet','island.courtesy','island.name','island.repair','island.state','island.identify','island.have','island.need','island.location','island.help','island.book','island.boss'];
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select r.* into req from public.world_pack_requests r join public.adventures a on a.id=r.adventure_id and a.user_id=r.user_id join public.curriculum_worlds w on w.id=r.world_id where r.id=new.request_id and r.user_id=auth.uid() and a.target_locale=r.target_locale and w.curriculum_version=r.curriculum_version and w.enabled;
 if not found or req.world_id<>'island' or req.template_version<>1 then raise exception 'request stale or unavailable' using errcode='42501';end if;
 if jsonb_typeof(new.slots) is distinct from 'object' or octet_length(new.slots::text)>4000 then raise exception 'invalid slots' using errcode='22023';end if;
 if (select count(*) from jsonb_object_keys(new.slots))<>cardinality(v_expected) then raise exception 'incomplete slots' using errcode='22023';end if;
 foreach v_id in array v_expected loop
  v_value:=new.slots->v_id;
  if jsonb_typeof(v_value) is distinct from 'string' or not coalesce(v_value #>> '{}' in ('community','travel','work','study','daily_life','culture'),false) then raise exception 'invalid slot' using errcode='22023';end if;
 end loop;
 return new;
end $$;
revoke all on function public.lexorune_validate_context_draft() from public,anon,authenticated;
create trigger validate_context_draft before insert on public.world_pack_context_drafts for each row execute function public.lexorune_validate_context_draft();
comment on table public.world_pack_context_drafts is 'Validated context choices only, NOT full teaching pack or mastery; never writes world_pack_approvals. No free text or personal memory retained.';
