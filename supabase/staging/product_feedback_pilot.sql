-- Staging only; do not activate until privacy, deletion, rate limit and RLS tests pass.
begin;
create schema lexorune_feedback_private;
revoke all on schema lexorune_feedback_private from public,anon,authenticated;
grant usage on schema lexorune_feedback_private to authenticated,service_role;
create table lexorune_feedback_private.config(singleton boolean primary key check(singleton),enabled boolean not null default false);
insert into lexorune_feedback_private.config values(true,false);
create table lexorune_feedback_private.reports(
 id uuid primary key,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 category text not null check(category in ('bug','exercise','grading','suggestion')),
 message text not null check(length(btrim(message)) between 1 and 500),
 phase text check(phase is null or phase ~ '^(island|village)\.[a-z-]{1,48}$'),
 variant text check(variant is null or variant in ('en-GB','en-US','es-ES','es-MX')),
 created_at timestamptz not null default now()
);
create index feedback_user_time on lexorune_feedback_private.reports(user_id,created_at);
create index feedback_expiry on lexorune_feedback_private.reports(created_at);
alter table lexorune_feedback_private.config enable row level security;
alter table lexorune_feedback_private.reports enable row level security;
revoke all on all tables in schema lexorune_feedback_private from public,anon,authenticated;
grant select,delete on lexorune_feedback_private.reports to service_role;
-- Separate opt-in action. Adult pilot only; no implicit capture or AI.
create function lexorune_feedback_private.available() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from lexorune_feedback_private.config where singleton and enabled) and exists(select 1 from public.profiles where user_id=auth.uid() and birth_date<=current_date-interval '18 years');
$$;
create function lexorune_feedback_private.send(p_id uuid,p_category text,p_message text,p_phase text,p_variant text) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or not lexorune_feedback_private.available() then raise exception 'feedback unavailable' using errcode='42501';end if;
 if p_id is null or p_category is null or p_category not in ('bug','exercise','grading','suggestion') or p_message is null or length(btrim(p_message)) not between 1 and 500 or length(p_message)>500 or (p_phase is not null and p_phase !~ '^(island|village)\.[a-z-]{1,48}$') or (p_variant is not null and p_variant not in ('en-GB','en-US','es-ES','es-MX')) then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended('lexorune-feedback:'||u::text,0));
 if exists(select 1 from lexorune_feedback_private.reports where id=p_id and user_id=u and category=p_category and message=btrim(p_message) and phase is not distinct from p_phase and variant is not distinct from p_variant) then return true;end if;
 if (select count(*) from lexorune_feedback_private.reports where user_id=u and created_at>=now()-interval '1 day')>=3 then return false;end if;
 insert into lexorune_feedback_private.reports(id,user_id,category,message,phase,variant) values(p_id,u,p_category,btrim(p_message),p_phase,p_variant) on conflict(id) do nothing;
 return found;
end $$;
create function lexorune_feedback_private.erase_own() returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'not authorized' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('lexorune-feedback:'||auth.uid()::text,0));
 delete from lexorune_feedback_private.reports where user_id=auth.uid();return true;
end $$;
revoke all on function lexorune_feedback_private.available(),lexorune_feedback_private.send(uuid,text,text,text,text),lexorune_feedback_private.erase_own() from public,anon,authenticated;
grant execute on function lexorune_feedback_private.available(),lexorune_feedback_private.send(uuid,text,text,text,text),lexorune_feedback_private.erase_own() to authenticated;
create function public.lexorune_feedback_available() returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.available()$$;
create function public.lexorune_send_feedback(p_id uuid,p_category text,p_message text,p_phase text default null,p_variant text default null) returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.send(p_id,p_category,p_message,p_phase,p_variant)$$;
create function public.lexorune_erase_feedback() returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.erase_own()$$;
revoke all on function public.lexorune_feedback_available(),public.lexorune_send_feedback(uuid,text,text,text,text),public.lexorune_erase_feedback() from public,anon,authenticated;
grant execute on function public.lexorune_feedback_available(),public.lexorune_send_feedback(uuid,text,text,text,text),public.lexorune_erase_feedback() to authenticated;
-- Invoker-only service API; existing Studio validates the creator's identity.
create function public.studio_product_feedback(p_offset integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc,r.id),'[]'::jsonb) from (select id,category,message,phase,variant,created_at from lexorune_feedback_private.reports where created_at>=now()-interval '90 days' order by created_at desc,id limit 20 offset greatest(0,least(coalesce(p_offset,0),10000))) r;
$$;
create function public.studio_delete_product_feedback(p_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
begin delete from lexorune_feedback_private.reports where id=p_id;return found;end $$;
create function public.studio_purge_product_feedback() returns bigint language plpgsql security invoker set search_path='' as $$
declare n bigint;begin delete from lexorune_feedback_private.reports where created_at<now()-interval '90 days';get diagnostics n=row_count;return n;end $$;
revoke all on function public.studio_product_feedback(integer),public.studio_delete_product_feedback(uuid),public.studio_purge_product_feedback() from public,anon,authenticated;
grant execute on function public.studio_product_feedback(integer),public.studio_delete_product_feedback(uuid),public.studio_purge_product_feedback() to service_role;
commit;
