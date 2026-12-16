-- Cole tudo no SQL editor. Pode rodar de novo sem problema (idempotente), mesmo se parte já foi aplicada.

-- == 20261216120000_game_howto_seen.sql ==
-- Preferência de interface: jogos cuja introdução a conta já viu. Nunca concede acesso nem maestria.
alter table public.profiles
 add column if not exists game_howto_seen text[] not null default '{}';
alter table public.profiles drop constraint if exists profile_game_howto_seen_valid;
alter table public.profiles add constraint profile_game_howto_seen_valid check (
  cardinality(game_howto_seen)<=20 and
  game_howto_seen <@ array['sound-hunt','mercado-encantado','enchanted-doors']::text[]);
grant update(game_howto_seen) on public.profiles to authenticated;


-- == 20261216160000_silent_intro_and_mission_checks.sql ==
-- 1) Introdução do modo silencioso também fica guardada na conta.
alter table public.profiles drop constraint if exists profile_game_howto_seen_valid;
alter table public.profiles add constraint profile_game_howto_seen_valid check (
 cardinality(game_howto_seen)<=20 and
 game_howto_seen <@ array['sound-hunt','mercado-encantado','enchanted-doors','silent-mode','oral-consent']::text[]);
-- 2) Marcas das missões do mundo (prática com pessoas reais) vivem na conta, não só no aparelho.
-- Chave: "<adventure_id>:<world>" -> lista de ids de missão. Preferência do aluno; nunca concede acesso nem maestria.
alter table public.profiles
 add column if not exists real_world_checks jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists profile_real_world_checks_valid;
alter table public.profiles add constraint profile_real_world_checks_valid check (jsonb_typeof(real_world_checks)='object' and pg_column_size(real_world_checks)<=16000);
grant update(real_world_checks) on public.profiles to authenticated;


-- == 20261216170000_official_challenge_pass_70.sql ==
-- Aprovação do desafio oficial: 70% de acertos (antes exigia 100%). Mesma função, só muda o critério de aprovação.
create or replace function lexorune_guardian_private.phase_beta_commit(p_run uuid,p_user uuid,p_ordinal integer,p_step text,p_result text,p_source text,p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare r public.island_phase_beta_runs%rowtype;m text;n integer;items jsonb;won boolean;at_time timestamptz:=now();
begin
 select * into r from public.island_phase_beta_runs where id=p_run and user_id=p_user for update;
 if not found or not lexorune_guardian_private.phase_beta_ready(r.adventure_id,p_user,r.target_locale,r.phase_id) then return false;end if;
 if p_ordinal is null or p_ordinal<0 or p_ordinal>=jsonb_array_length(r.tasks) or p_step is null or p_step is distinct from r.tasks->p_ordinal->>'step' or p_result is null or p_result not in ('correct','incorrect','unassessed') then return false;end if;
 n:=jsonb_array_length(r.receipts);m:=r.tasks->p_ordinal->>'modality';
 if p_ordinal<n then return true;end if;
 if r.completed_at is not null or p_ordinal<>n then return false;end if;
 if p_result='unassessed' then
 if p_source is distinct from 'self_report' then return false;end if;
 elsif m='speaking' then
 if p_source is distinct from 'server_audio' or not exists(select 1 from public.island_phase_beta_audio_attempts a where a.request_id=p_request and a.run_id=r.id and a.user_id=p_user and a.ordinal=p_ordinal and a.status=p_result) then return false;end if;
 elsif m='listening' then
 if p_source is distinct from 'server_audio' or not p_ordinal=any(r.delivered) then return false;end if;
 elsif m not in ('reading','writing') or p_source is distinct from 'server_text' then return false;end if;
 items:=r.receipts||jsonb_build_array(jsonb_build_object('ordinal',p_ordinal,'step',p_step,'modality',m,'result',p_result,'source',p_source,'checked_at',at_time));
 if jsonb_array_length(items)=jsonb_array_length(r.tasks) then
 won:=(select count(*) filter (where i->>'result'='correct') from jsonb_array_elements(items) i)*10>=jsonb_array_length(items)*7;
 if won then
 if r.mode='transfer' then
 insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version,transfer_at) values(r.adventure_id,p_user,r.phase_id,r.target_locale,r.route_version,at_time) on conflict(adventure_id,phase_id,target_locale,route_version) do nothing;
 else
 update public.locale_phase_approvals set retained_at=at_time where adventure_id=r.adventure_id and user_id=p_user and target_locale=r.target_locale and phase_id=r.phase_id and route_version=r.route_version and transfer_at<=r.started_at-interval '24 hours' and retained_at is null;
 if not found and not exists(select 1 from public.locale_phase_approvals where adventure_id=r.adventure_id and user_id=p_user and target_locale=r.target_locale and phase_id=r.phase_id and route_version=r.route_version and retained_at is not null) then return false;end if;
 end if;end if;
 update public.island_phase_beta_runs set receipts=items,completed_at=at_time,passed=won where id=r.id;
 else update public.island_phase_beta_runs set receipts=items where id=r.id;end if;return true;
end $$;


-- == 20261216180001_learner_state.sql ==
-- Estado do aluno guardado na conta (diário, descobertas, introduções vistas). O aparelho só mantém cache.
-- Nunca concede acesso nem maestria: é só estado de interface e rascunho.
create table if not exists public.learner_state(
 user_id uuid not null references auth.users(id) on delete cascade,
 key text not null check (char_length(key)<=200 and key like 'lexorune%'),
 value text not null check (char_length(value)<=20000),
 updated_at timestamptz not null default now(),
 primary key(user_id,key));
alter table public.learner_state enable row level security;
drop policy if exists learner_state_select on public.learner_state;
create policy learner_state_select on public.learner_state for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists learner_state_insert on public.learner_state;
create policy learner_state_insert on public.learner_state for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists learner_state_update on public.learner_state;
create policy learner_state_update on public.learner_state for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
drop policy if exists learner_state_delete on public.learner_state;
create policy learner_state_delete on public.learner_state for delete to authenticated using (user_id=(select auth.uid()));
grant select,insert,update,delete on public.learner_state to authenticated;
