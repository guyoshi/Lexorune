-- Preferência de interface: jogos cuja introdução a conta já viu. Nunca concede acesso nem maestria.
alter table public.profiles
 add column game_howto_seen text[] not null default '{}',
 add constraint profile_game_howto_seen_valid check (
  cardinality(game_howto_seen)<=20 and
  game_howto_seen <@ array['sound-hunt','mercado-encantado','enchanted-doors']::text[]);
grant update(game_howto_seen) on public.profiles to authenticated;
