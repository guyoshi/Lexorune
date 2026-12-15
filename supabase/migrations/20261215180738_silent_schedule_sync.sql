create table public.silent_schedule_items (
 adventure_id uuid not null references public.adventures(id) on delete cascade,
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 item_key text not null check(item_key='@mode' or item_key ~ '^[a-zA-Z0-9._:-]{1,160}$'),
 pending boolean not null,
 changed_ms bigint not null check(changed_ms>0),
 operation_id uuid not null,
 primary key(adventure_id,target_locale,item_key)
);
alter table public.silent_schedule_items enable row level security;
revoke all on public.silent_schedule_items from public,anon,authenticated;
grant select,insert,update on public.silent_schedule_items to authenticated;
create policy silent_schedule_select on public.silent_schedule_items for select to authenticated using (exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale::text=silent_schedule_items.target_locale));
create policy silent_schedule_insert on public.silent_schedule_items for insert to authenticated with check (exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale::text=silent_schedule_items.target_locale));
create policy silent_schedule_update on public.silent_schedule_items for update to authenticated using (exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale::text=silent_schedule_items.target_locale)) with check (exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale::text=silent_schedule_items.target_locale));
create function public.lexorune_sync_silent_v1(p_adventure_id uuid,p_target_locale text,p_ops jsonb default '[]'::jsonb)
returns table(item_key text,pending boolean,changed_ms bigint,operation_id uuid)
language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.adventures a where a.id=p_adventure_id and a.user_id=auth.uid() and a.target_locale::text=p_target_locale) then raise exception 'scope' using errcode='42501';end if;
 if jsonb_typeof(p_ops) is distinct from 'array' or jsonb_array_length(p_ops)>500 then raise exception 'invalid operations' using errcode='22023';end if;
 if exists(select 1 from jsonb_to_recordset(p_ops) as x(item_key text,pending boolean,changed_ms bigint,operation_id uuid) where x.item_key is null or (x.item_key<>'@mode' and x.item_key !~ '^[a-zA-Z0-9._:-]{1,160}$') or x.pending is null or x.changed_ms is null or x.changed_ms<=0 or x.changed_ms>extract(epoch from clock_timestamp())*1000+300000 or x.operation_id is null) then raise exception 'invalid operation' using errcode='22023';end if;
 insert into public.silent_schedule_items as s(adventure_id,target_locale,item_key,pending,changed_ms,operation_id)
 select p_adventure_id,p_target_locale,x.item_key,x.pending,x.changed_ms,x.operation_id from (select distinct on(o.item_key) o.* from jsonb_to_recordset(p_ops) as o(item_key text,pending boolean,changed_ms bigint,operation_id uuid) order by o.item_key,o.changed_ms desc,o.operation_id desc) x
 on conflict on constraint silent_schedule_items_pkey do update set pending=excluded.pending,changed_ms=excluded.changed_ms,operation_id=excluded.operation_id where (excluded.changed_ms,excluded.operation_id)>(s.changed_ms,s.operation_id);
 return query select s.item_key,s.pending,s.changed_ms,s.operation_id from public.silent_schedule_items s where s.adventure_id=p_adventure_id and s.target_locale=p_target_locale order by s.item_key;
end;$$;
revoke all on function public.lexorune_sync_silent_v1(uuid,text,jsonb) from public,anon;
grant execute on function public.lexorune_sync_silent_v1(uuid,text,jsonb) to authenticated;
