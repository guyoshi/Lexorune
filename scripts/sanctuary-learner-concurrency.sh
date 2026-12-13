#!/usr/bin/env bash
# Executed only in the CI PostgreSQL container. Two independent database sessions.
set -euo pipefail
export PGCONNECT_TIMEOUT=5
test "${PGHOST:-}" = 127.0.0.1
test "${PGDATABASE:-}" = lexorune_greeting_fixture
test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select current_database()")" = lexorune_greeting_fixture
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
psql -X -v ON_ERROR_STOP=1 -1 -f supabase/staging/sanctuary_learner_seed.sql
adventure=d1000000-0000-4000-8000-000000000001
owner=d2000000-0000-4000-8000-000000000001
# Session A holds the owner adventure lock through commit. Session B races with the same revision.
PGAPPNAME=lexorune-sanctuary-device-a psql -X -At -v ON_ERROR_STOP=1 > "$tmp/a" <<SQL &
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','$owner',true);
select public.lexorune_sanctuary_append_v1('$adventure',2,0,'d3000000-0000-4000-8000-000000000001','rabbit.hello')->>'status';
select pg_sleep(3);
commit;
SQL
pid_a=$!
# Confirm A has entered its post-write sleep before starting B; do not rely on arbitrary timing.
ready=false
for attempt in $(seq 1 50); do
  if [ "$(psql -X -At -v ON_ERROR_STOP=1 -c "select exists(select 1 from pg_stat_activity where application_name='lexorune-sanctuary-device-a' and wait_event='PgSleep')")" = t ]; then ready=true; break; fi
  sleep .05
done
test "$ready" = true
PGAPPNAME=lexorune-sanctuary-device-b psql -X -At -v ON_ERROR_STOP=1 > "$tmp/b" <<SQL &
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','$owner',true);
select public.lexorune_sanctuary_append_v1('$adventure',2,0,'d3000000-0000-4000-8000-000000000002','rabbit.hello')->>'status';
commit;
SQL
pid_b=$!
wait "$pid_a"
wait "$pid_b"
grep -qx applied "$tmp/a"
grep -qx conflict "$tmp/b"
# Both devices reopen the same authoritative stream. No duplicate event, and retries remain safe.
psql -X -v ON_ERROR_STOP=1 <<SQL
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','$owner',true);
do \$\$ declare j jsonb;begin
 j:=public.lexorune_sanctuary_read_v1('$adventure',2);
 if jsonb_array_length(j->'events')<>1 or j->'events'->0->>'nodeId'<>'rabbit.hello' then raise exception 'concurrent history mismatch';end if;
 if public.lexorune_sanctuary_append_v1('$adventure',2,0,'d3000000-0000-4000-8000-000000000001','rabbit.hello')->>'status'<>'replay' then raise exception 'retry after concurrency failed';end if;
 if public.lexorune_sanctuary_append_v1('$adventure',2,1,'d3000000-0000-4000-8000-000000000002','rabbit.hello')->>'status'<>'unchanged' then raise exception 'stale client reconciliation failed';end if;
end \$\$;
rollback;
SQL
echo "Independent PostgreSQL sessions: one applied, one conflict, one stored event; retry and reread passed."
# Synthetic committed data exists only in the job-local database, destroyed with the service container.
