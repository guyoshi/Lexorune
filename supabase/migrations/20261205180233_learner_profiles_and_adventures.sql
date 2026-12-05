alter table public.profiles
 add column origin_country text check (char_length(origin_country)<=80),
 add column residence_country text check (char_length(residence_country)<=80),
 add column native_language text check (char_length(native_language)<=35),
 add column known_languages text[] not null default '{}' check (cardinality(known_languages)<=12),
 add column preferred_ai text not null default 'chatgpt' check (preferred_ai in ('chatgpt','claude','other')),
 add column theme text not null default 'auto' check (theme in ('auto','light','dark')),
 add column sound_enabled boolean not null default true,
 add column onboarding_complete boolean not null default false,
 add constraint profile_complete_fields check (not onboarding_complete or (nullif(btrim(display_name),'') is not null and nullif(btrim(native_language),'') is not null));
revoke update on public.profiles from authenticated;
grant update(display_name,interface_locale,origin_country,residence_country,native_language,known_languages,preferred_ai,theme,sound_enabled,onboarding_complete) on public.profiles to authenticated;
create table public.adventures (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 target_language text not null check (target_language in ('en','es')),
 target_locale text not null,
 instruction_locale text not null check (instruction_locale in ('pt-BR','pt-PT','en-GB','en-US','es-ES','es-MX')),
 goal text not null check (goal in ('travel','work','everyday','study','culture','other')),
 goal_detail text not null default '' check (char_length(goal_detail)<=240),
 self_reported_level text not null check (self_reported_level in ('beginner','some','intermediate','advanced','unsure')),
 daily_minutes integer not null check (daily_minutes in (15,30)),
 created_at timestamptz not null default now(),
 constraint one_adventure_per_language unique(user_id,target_language),
 constraint valid_target_variant check ((target_language='en' and target_locale in ('en-GB','en-US')) or (target_language='es' and target_locale in ('es-ES','es-MX'))),
 constraint distinct_instruction_language check (split_part(instruction_locale,'-',1)<>target_language)
);
alter table public.adventures enable row level security;
revoke all on public.adventures from public, anon, authenticated;
grant select on public.adventures to authenticated;
grant insert(target_language,target_locale,instruction_locale,goal,goal_detail,self_reported_level,daily_minutes) on public.adventures to authenticated;
grant update(target_locale,instruction_locale,goal,goal_detail,daily_minutes) on public.adventures to authenticated;
create policy "owner reads adventures" on public.adventures for select to authenticated using ((select auth.uid())=user_id);
create policy "owner creates adventures" on public.adventures for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owner edits adventures" on public.adventures for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
