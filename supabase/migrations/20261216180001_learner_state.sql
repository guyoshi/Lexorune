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
