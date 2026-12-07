-- GitHub App user authorization pilot: only service role can access encrypted tokens.
create table public.github_exchange_connections(
 user_id uuid primary key references auth.users(id) on delete cascade,
 generation uuid not null default gen_random_uuid(),
 repository text not null check(repository ~ '^[a-z0-9][a-z0-9-]{0,38}/[a-z0-9_.-]{1,100}$' and repository<>'guyoshi/lexorune'),
 repo_id bigint unique, owner_id bigint, branch text,
 device_cipher text, device_expires_at timestamptz, next_poll_at timestamptz, poll_interval integer not null default 5 check(poll_interval between 5 and 120),
 token_cipher text, token_expires_at timestamptz, verified_at timestamptz,
 lease_id uuid,lease_until timestamptz,
 check((token_cipher is null)=(token_expires_at is null)),
 check(verified_at is null or (token_cipher is not null and repo_id is not null and owner_id is not null and branch is not null))
);
alter table public.github_exchange_connections enable row level security;
revoke all on public.github_exchange_connections from public,anon,authenticated;
grant select,insert,update,delete on public.github_exchange_connections to service_role;
