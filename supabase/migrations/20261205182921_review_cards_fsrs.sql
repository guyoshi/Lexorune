create table public.review_cards (
 adventure_id uuid not null,
 user_id uuid not null default auth.uid(),
 item_id text not null check(item_id in ('hello','morning','goodbye')),
 modality text not null check(modality in ('reading','writing','listening')),
 algorithm text not null default 'fsrs6-ts5.4.2' check(algorithm='fsrs6-ts5.4.2'),
 revision integer not null check(revision>=1),
 card jsonb not null check(jsonb_typeof(card)='object' and octet_length(card::text)<=4096),
 last_result text not null check(last_result in ('correct','incorrect')),
 consecutive_delayed integer not null default 0 check(consecutive_delayed between 0 and 1000),
 due_at timestamptz not null,
 reviewed_at timestamptz not null,
 primary key(adventure_id,item_id,modality),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.review_cards enable row level security;
revoke all on public.review_cards from public,anon,authenticated;
grant select on public.review_cards to authenticated;
grant insert(adventure_id,item_id,modality,revision,card,last_result,consecutive_delayed,due_at,reviewed_at) on public.review_cards to authenticated;
grant update(revision,card,last_result,consecutive_delayed,due_at,reviewed_at) on public.review_cards to authenticated;
create policy "owner reads review cards" on public.review_cards for select to authenticated using ((select auth.uid())=user_id);
create policy "owner creates review cards" on public.review_cards for insert to authenticated with check ((select auth.uid())=user_id);
create policy "owner edits review cards" on public.review_cards for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create index review_cards_owner_due on public.review_cards(user_id,adventure_id,due_at);
comment on table public.review_cards is 'Client FSRS schedules and practice indicators only; never authoritative mastery or unlock evidence.';
