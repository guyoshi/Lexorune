-- Preferência de interface: jogos cuja introdução a conta já viu. Nunca concede acesso nem maestria.
alter table public.profiles
 add column if not exists game_howto_seen text[] not null default '{}';
alter table public.profiles drop constraint if exists profile_game_howto_seen_valid;
alter table public.profiles add constraint profile_game_howto_seen_valid check (
  cardinality(game_howto_seen)<=20 and
  game_howto_seen <@ array['sound-hunt','mercado-encantado','enchanted-doors']::text[]);
grant update(game_howto_seen) on public.profiles to authenticated;
