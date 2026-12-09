-- Synthetic owner-only chat audio; separate from editorial catalogue.
alter table public.lexorune_ai_pilot_usage add column reply_audio_hash text;
create table public.lexorune_chat_audio (
 asset_key text primary key check(asset_key ~ '^[0-9a-f]{64}$'),
 user_id uuid not null references auth.users(id) on delete cascade,
 model text not null, voice_id text not null, locale text not null,
 bytes integer not null check(bytes between 1 and 2000),
 price_per_million numeric not null check(price_per_million>=0),
 state text not null default 'reserved' check(state in ('reserved','ready','failed')),
 cache_hits bigint not null default 0,
 created_at timestamptz not null default now()
);
alter table public.lexorune_chat_audio enable row level security;
revoke all on public.lexorune_chat_audio from public,anon,authenticated;
grant select,insert,update,delete on public.lexorune_chat_audio to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('lexorune-chat-audio','lexorune-chat-audio',false,5242880,array['audio/mpeg'])
on conflict(id) do nothing;
create function public.lexorune_chat_audio_hit(p_key text,p_user uuid) returns void language sql security invoker set search_path='' as $$
 update public.lexorune_chat_audio set cache_hits=cache_hits+1 where asset_key=p_key and user_id=p_user and state='ready';
$$;
revoke all on function public.lexorune_chat_audio_hit(text,uuid) from public,anon,authenticated;
grant execute on function public.lexorune_chat_audio_hit(text,uuid) to service_role;
create function public.lexorune_chat_audio_summary() returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(g)),'[]'::jsonb) from (
 select to_char(date_trunc('month',created_at at time zone 'UTC'),'YYYY-MM') as month,model,count(*) as generations,count(*) filter(where state='ready') as ready,count(*) filter(where state<>'ready') as unresolved,sum(bytes) as reserved_bytes,coalesce(sum(bytes) filter(where state='ready'),0) as ready_bytes,sum(cache_hits) as cache_hits,sum(bytes*price_per_million/1000000) as estimated_reserved_usd
 from public.lexorune_chat_audio group by 1,2 order by 1 desc,2) g;
$$;
revoke all on function public.lexorune_chat_audio_summary() from public,anon,authenticated;
grant execute on function public.lexorune_chat_audio_summary() to service_role;
