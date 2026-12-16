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
