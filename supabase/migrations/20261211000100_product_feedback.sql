-- Feedback do produto (fase de teste): nota rápida 1-5, categoria, texto opcional e contexto da tela.
-- Idempotente; substitui o piloto de supabase/staging/product_feedback_pilot.sql. Só adultos; limite diário; sem IA.
begin;
create schema if not exists lexorune_feedback_private;
revoke all on schema lexorune_feedback_private from public,anon,authenticated;
grant usage on schema lexorune_feedback_private to authenticated,service_role;
create table if not exists lexorune_feedback_private.config(singleton boolean primary key check(singleton),enabled boolean not null default false);
insert into lexorune_feedback_private.config values(true,true) on conflict(singleton) do update set enabled=true;
create table if not exists lexorune_feedback_private.reports(
 id uuid primary key,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 category text not null,
 message text not null default '',
 phase text,
 variant text,
 created_at timestamptz not null default now()
);
alter table lexorune_feedback_private.reports add column if not exists context text;
alter table lexorune_feedback_private.reports add column if not exists rating smallint;
alter table lexorune_feedback_private.reports drop constraint if exists reports_category_check,drop constraint if exists reports_message_check,drop constraint if exists reports_phase_check,drop constraint if exists reports_variant_check,drop constraint if exists reports_context_check,drop constraint if exists reports_rating_check,drop constraint if exists reports_content_check;
alter table lexorune_feedback_private.reports
 add constraint reports_category_check check(category in ('bug','exercise','grading','suggestion','praise','other')),
 add constraint reports_message_check check(length(message)<=500),
 add constraint reports_phase_check check(phase is null or phase ~ '^(island|village)\.[a-z-]{1,48}$'),
 add constraint reports_variant_check check(variant is null or variant in ('en-GB','en-US','es-ES','es-MX')),
 add constraint reports_context_check check(context is null or context ~ '^[a-z0-9._:-]{1,64}$'),
 add constraint reports_rating_check check(rating is null or rating between 1 and 5),
 add constraint reports_content_check check(length(btrim(message))>0 or rating is not null);
create index if not exists feedback_user_time on lexorune_feedback_private.reports(user_id,created_at);
create index if not exists feedback_expiry on lexorune_feedback_private.reports(created_at);
alter table lexorune_feedback_private.config enable row level security;
alter table lexorune_feedback_private.reports enable row level security;
revoke all on all tables in schema lexorune_feedback_private from public,anon,authenticated;
grant select,delete on lexorune_feedback_private.reports to service_role;
create or replace function lexorune_feedback_private.available() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from lexorune_feedback_private.config where singleton and enabled) and exists(select 1 from public.profiles where user_id=auth.uid() and birth_date<=current_date-interval '18 years');
$$;
drop function if exists public.lexorune_send_feedback(uuid,text,text,text,text);
drop function if exists lexorune_feedback_private.send(uuid,text,text,text,text);
create function lexorune_feedback_private.send(p_id uuid,p_category text,p_message text,p_phase text,p_variant text,p_context text,p_rating smallint) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();m text:=btrim(coalesce(p_message,''));
begin
 if u is null or not lexorune_feedback_private.available() then raise exception 'feedback unavailable' using errcode='42501';end if;
 if p_id is null or p_category is null or p_category not in ('bug','exercise','grading','suggestion','praise','other') or length(m)>500 or (m='' and p_rating is null) or (p_rating is not null and p_rating not between 1 and 5) or (p_phase is not null and p_phase !~ '^(island|village)\.[a-z-]{1,48}$') or (p_variant is not null and p_variant not in ('en-GB','en-US','es-ES','es-MX')) or (p_context is not null and p_context !~ '^[a-z0-9._:-]{1,64}$') then raise exception 'invalid feedback' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended('lexorune-feedback:'||u::text,0));
 if exists(select 1 from lexorune_feedback_private.reports where id=p_id and user_id=u) then return true;end if;
 if (select count(*) from lexorune_feedback_private.reports where user_id=u and created_at>=now()-interval '1 day')>=20 then return false;end if;
 insert into lexorune_feedback_private.reports(id,user_id,category,message,phase,variant,context,rating) values(p_id,u,p_category,m,p_phase,p_variant,p_context,p_rating) on conflict(id) do nothing;
 return true;
end $$;
create or replace function lexorune_feedback_private.erase_own() returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'not authorized' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('lexorune-feedback:'||auth.uid()::text,0));
 delete from lexorune_feedback_private.reports where user_id=auth.uid();return true;
end $$;
revoke all on function lexorune_feedback_private.available(),lexorune_feedback_private.send(uuid,text,text,text,text,text,smallint),lexorune_feedback_private.erase_own() from public,anon,authenticated;
grant execute on function lexorune_feedback_private.available(),lexorune_feedback_private.send(uuid,text,text,text,text,text,smallint),lexorune_feedback_private.erase_own() to authenticated;
create or replace function public.lexorune_feedback_available() returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.available()$$;
create function public.lexorune_send_feedback(p_id uuid,p_category text,p_message text default '',p_phase text default null,p_variant text default null,p_context text default null,p_rating smallint default null) returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.send(p_id,p_category,p_message,p_phase,p_variant,p_context,p_rating)$$;
create or replace function public.lexorune_erase_feedback() returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.erase_own()$$;
revoke all on function public.lexorune_feedback_available(),public.lexorune_send_feedback(uuid,text,text,text,text,text,smallint),public.lexorune_erase_feedback() from public,anon,authenticated;
grant execute on function public.lexorune_feedback_available(),public.lexorune_send_feedback(uuid,text,text,text,text,text,smallint),public.lexorune_erase_feedback() to authenticated;
create or replace function public.studio_product_feedback(p_offset integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc,r.id),'[]'::jsonb) from (select id,category,message,phase,variant,context,rating,created_at from lexorune_feedback_private.reports where created_at>=now()-interval '90 days' order by created_at desc,id limit 20 offset greatest(0,least(coalesce(p_offset,0),10000))) r
$$;
create or replace function public.studio_delete_product_feedback(p_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
begin delete from lexorune_feedback_private.reports where id=p_id;return found;end $$;
create or replace function public.studio_purge_product_feedback() returns bigint language plpgsql security invoker set search_path='' as $$
declare n bigint;begin delete from lexorune_feedback_private.reports where created_at<now()-interval '90 days';get diagnostics n=row_count;return n;end $$;
revoke all on function public.studio_product_feedback(integer),public.studio_delete_product_feedback(uuid),public.studio_purge_product_feedback() from public,anon,authenticated;
grant execute on function public.studio_product_feedback(integer),public.studio_delete_product_feedback(uuid),public.studio_purge_product_feedback() to service_role;
commit;
