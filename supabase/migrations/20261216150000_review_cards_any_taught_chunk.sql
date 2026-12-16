-- ADR-0022: o cartão de revisão espaçada aceita qualquer chunk ensinado (não só hello/morning/goodbye).
-- Só relaxa o check; não apaga nem altera cartões existentes. A fila do app continua nos 3 itens até a ligação do cliente.
alter table public.review_cards drop constraint if exists review_cards_item_id_check;
alter table public.review_cards add constraint review_cards_item_id_check check(item_id ~ '^[a-z0-9][a-z0-9-]{0,119}$');
