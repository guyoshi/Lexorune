create table public.drive_exchange_connections(
 user_id uuid primary key references auth.users(id) on delete cascade,
 generation uuid not null unique,
 state_hash text unique check(state_hash is null or state_hash ~ '^[A-Za-z0-9_-]{43}$'),
 verifier text check(verifier is null or verifier ~ '^[A-Za-z0-9_-]{43}$'),
 state_expires_at timestamptz,
 refresh_cipher text check(refresh_cipher is null or length(refresh_cipher) between 32 and 16384),
 verified_at timestamptz,
 lease_id uuid,
 lease_until timestamptz,
 check((state_hash is null and verifier is null and state_expires_at is null) or (state_hash is not null and verifier is not null and state_expires_at is not null and refresh_cipher is null)),
 check(verified_at is null or refresh_cipher is not null),
 check((lease_id is null)=(lease_until is null))
);
alter table public.drive_exchange_connections enable row level security;
revoke all on public.drive_exchange_connections from public,anon,authenticated;
grant select,insert,update,delete on public.drive_exchange_connections to service_role;
comment on table public.drive_exchange_connections is 'Server-only OAuth connection state. Refresh credentials encrypted with per-user/generation associated data. No client access, no learner content.';
