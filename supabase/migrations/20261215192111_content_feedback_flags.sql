begin;
-- Content flags share the existing private feedback store, consent and daily limit.
alter table lexorune_feedback_private.reports add column if not exists report_data jsonb, add column if not exists review_status text not null default 'pending';
alter table lexorune_feedback_private.reports drop constraint if exists reports_content_check;
alter table lexorune_feedback_private.reports add constraint reports_content_check check(length(btrim(message))>0 or rating is not null or report_data is not null);
alter table lexorune_feedback_private.reports add constraint reports_review_status_check check(review_status in ('pending','reviewing','resolved'));
create index if not exists feedback_content_group on lexorune_feedback_private.reports((report_data->>'kind'),(report_data->>'asset'),created_at desc) where report_data is not null;
grant update(review_status) on lexorune_feedback_private.reports to service_role;
create or replace function lexorune_feedback_private.send_content(p_id uuid,p_data jsonb,p_message text) returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); m text:=btrim(coalesce(p_message,'')); k text:=p_data->>'kind'; a text:=p_data->>'asset'; r text:=p_data->>'reason'; ph text:=p_data->>'phase'; v text:=p_data->>'variant';
begin
 if u is null or not lexorune_feedback_private.available() then raise exception 'feedback unavailable' using errcode='42501';end if;
 if p_id is null or p_data is null or jsonb_typeof(p_data)<>'object' or length(p_data::text)>2048 or length(m)>500 or k is null or k not in ('video','image','exercise') or a is null or a !~ '^[A-Za-z0-9._:/-]{1,180}$' or r is null or not ((k='video' and r in ('unavailable','mismatch','accent','audio','captions','other')) or (k='image' and r in ('unavailable','mismatch','incorrect','quality','other')) or (k='exercise' and r in ('prompt','translation','options','grading','technical','other'))) then raise exception 'invalid report' using errcode='22023';end if;
 if exists(select 1 from jsonb_each(p_data) as e(key,value) where key not in ('kind','asset','reason','phase','lesson','item','variant','phrase') or jsonb_typeof(value)<>'string' or length(value #>> '{}')>240) or (v is not null and v not in ('en-GB','en-US','es-ES','es-MX')) then raise exception 'invalid context' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended('lexorune-feedback:'||u::text,0));
 if exists(select 1 from lexorune_feedback_private.reports where id=p_id and user_id=u and report_data=p_data and message=m) then return true;end if;
 if (select count(*) from lexorune_feedback_private.reports where user_id=u and created_at>=now()-interval '1 day')>=20 then return false;end if;
 insert into lexorune_feedback_private.reports(id,user_id,category,message,phase,variant,context,report_data)
 values(p_id,u,case when k='exercise' and r='grading' then 'grading' when k='exercise' or r='mismatch' then 'exercise' else 'bug' end,m,case when ph ~ '^(island|village)\.[a-z-]{1,48}$' then ph else null end,v,'content-report-v1',p_data) on conflict(id) do nothing;
 return found;
end $$;
revoke all on function lexorune_feedback_private.send_content(uuid,jsonb,text) from public,anon,authenticated;
grant execute on function lexorune_feedback_private.send_content(uuid,jsonb,text) to authenticated;
create or replace function public.lexorune_send_content_report(p_id uuid,p_data jsonb,p_message text default '') returns boolean language sql security invoker set search_path='' as $$select lexorune_feedback_private.send_content(p_id,p_data,p_message)$$;
revoke all on function public.lexorune_send_content_report(uuid,jsonb,text) from public,anon,authenticated;
grant execute on function public.lexorune_send_content_report(uuid,jsonb,text) to authenticated;
create or replace function public.studio_content_feedback_groups(p_offset integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 with g as (select report_data->>'kind' as kind,report_data->>'asset' as asset,count(*) as count,max(created_at) as last_at,case when bool_or(review_status='pending') then 'pending' when bool_or(review_status='reviewing') then 'reviewing' else 'resolved' end as status from lexorune_feedback_private.reports where report_data is not null group by 1,2),
 page as (select * from g order by case status when 'pending' then 0 when 'reviewing' then 1 else 2 end,last_at desc,kind,asset limit 20 offset greatest(0,coalesce(p_offset,0)))
 select jsonb_build_object('total',(select count(*) from g),'groups',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb));
$$;
create or replace function public.studio_content_feedback_details(p_kind text,p_asset text,p_offset integer default 0) returns jsonb language sql stable security invoker set search_path='' as $$
 with matching as (select id,report_data,message,created_at,review_status from lexorune_feedback_private.reports where report_data->>'kind'=p_kind and report_data->>'asset'=p_asset), page as (select * from matching order by created_at desc,id limit 20 offset greatest(0,coalesce(p_offset,0)))
 select jsonb_build_object('total',(select count(*) from matching),'rows',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb));
$$;
create or replace function public.studio_set_content_feedback_status(p_kind text,p_asset text,p_status text,p_through timestamptz) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_kind is null or p_kind not in ('video','image','exercise') or p_asset is null or p_asset !~ '^[A-Za-z0-9._:/-]{1,180}$' or p_status is null or p_status not in ('pending','reviewing','resolved') or p_through is null then raise exception 'invalid report' using errcode='22023';end if;
 update lexorune_feedback_private.reports set review_status=p_status where report_data->>'kind'=p_kind and report_data->>'asset'=p_asset and created_at<=p_through;return found;
end $$;
revoke all on function public.studio_content_feedback_groups(integer),public.studio_content_feedback_details(text,text,integer),public.studio_set_content_feedback_status(text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.studio_content_feedback_groups(integer),public.studio_content_feedback_details(text,text,integer),public.studio_set_content_feedback_status(text,text,text,timestamptz) to service_role;
commit;
