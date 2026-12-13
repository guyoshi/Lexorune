create table public.lexo_fixed_audio_ledger (
 asset_key text primary key check(asset_key ~ '^v1/(pt-BR|en-GB)/[0-9a-f]{64}[.]mp3$'),
 locale text not null check(locale in ('pt-BR','en-GB')),
 line_id text not null check(line_id in ('lesson:greet:intro','lesson:greet:apply','lesson:greet:practiceDone','lesson:greet:verified')),
 bytes integer not null check(bytes between 1 and 500),
 model text not null check(model in ('s3-pro-free','s3-pro')),
 voice_id text not null check(length(voice_id) between 1 and 128),
 state text not null default 'reserved' check(state in ('reserved','ready','failed')),
 created_at timestamptz not null default now()
);
alter table public.lexo_fixed_audio_ledger enable row level security;
revoke all on public.lexo_fixed_audio_ledger from public,anon,authenticated;
grant select,insert,update on public.lexo_fixed_audio_ledger to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('lexorune-fixed-lexo-audio','lexorune-fixed-lexo-audio',false,5242880,array['audio/mpeg'])
on conflict(id) do nothing;
create function public.reserve_lexo_fixed_audio(p_key text,p_locale text,p_line text,p_bytes integer,p_model text,p_voice text,p_budget integer)
returns text language plpgsql security invoker set search_path='' as $$
declare previous text; used bigint;
begin
 if p_budget<1 or p_budget>100000 or p_bytes<1 or p_bytes>500 then return 'blocked'; end if;
 perform pg_catalog.pg_advisory_xact_lock(8620261213);
 select state into previous from public.lexo_fixed_audio_ledger where asset_key=p_key;
 if previous='ready' then return 'existing'; end if;
 if previous is not null then return 'blocked'; end if;
 select coalesce(sum(bytes),0) into used from public.lexo_fixed_audio_ledger;
 if used+p_bytes>p_budget then return 'blocked'; end if;
 insert into public.lexo_fixed_audio_ledger(asset_key,locale,line_id,bytes,model,voice_id,state)
 values(p_key,p_locale,p_line,p_bytes,p_model,p_voice,'reserved');
 return 'reserved';
end; $$;
revoke all on function public.reserve_lexo_fixed_audio(text,text,text,integer,text,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_lexo_fixed_audio(text,text,text,integer,text,text,integer) to service_role;
