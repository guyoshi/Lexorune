#!/usr/bin/env bash
# No network other than the disposable local PostgreSQL service.
set -euo pipefail
test "${PGHOST:-}" = 127.0.0.1
test "${PGDATABASE:-}" = lexorune_greeting_fixture
test "${PGOPTIONS:-}" = '-c lexorune.disposable_fixture=greeting-concurrency'
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
node --experimental-strip-types scripts/greeting-pilot-package.mjs > "$tmp/package.sql"
psql -X -v ON_ERROR_STOP=1 -f "$tmp/package.sql"
psql -X -v ON_ERROR_STOP=1 -f supabase/staging/greeting_concurrency_setup.sql
run="$(psql -X -At -v ON_ERROR_STOP=1 -c "select id from public.island_study_runs where adventure_id='d5000000-0000-4000-8000-000000000001' and completed_at is null")"
test -n "$run"
auth="set local role authenticated; select set_config('request.jwt.claim.sub','d6000000-0000-4000-8000-000000000001',true);"
scope="'d5000000-0000-4000-8000-000000000001','en-US','$run','greet-core-candidate-1','greeting-revision-v1'"
wait_for(){
  local app="$1" event="$2"
  for i in $(seq 1 50); do
    if test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from pg_stat_activity where application_name='$app' and $event")" = 1; then return; fi
    sleep .1
  done
  echo "Expected concurrent wait was not observed: $app" >&2
  return 1
}
race(){
 local ordinal="$1" id1="$2" id2="$3" step win lose resume_pid
 step="$(psql -X -At -v ON_ERROR_STOP=1 -c "select step_id from lexorune_private.phase_revision_keys where target_locale='en-US' and content_revision='greet-core-candidate-1' and mode='practice' and ordinal=$ordinal")"
 test -n "$step"
 PGAPPNAME=greet-writer-one psql -X -At -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "begin; $auth select public.lexorune_submit_greeting_v1($scope,'$id1',$ordinal,'$step','continue'); select pg_sleep(4); commit;" > "$tmp/one" 2>&1 &
 win=$!
 wait_for greet-writer-one "wait_event='PgSleep'"
 PGAPPNAME=greet-writer-two psql -X -At -v ON_ERROR_STOP=1 -v VERBOSITY=verbose -c "begin; $auth select public.lexorune_submit_greeting_v1($scope,'$id2',$ordinal,'$step','skip'); commit;" > "$tmp/two" 2>&1 &
 lose=$!
 wait_for greet-writer-two "wait_event_type='Lock'"
 PGAPPNAME=greet-resume psql -X -At -v ON_ERROR_STOP=1 -c "begin; $auth select public.lexorune_start_greeting_v1('d5000000-0000-4000-8000-000000000001','en-US','practice','greeting-revision-v1'); commit;" > "$tmp/resume" 2>&1 &
 resume_pid=$!
 wait "$win"
 if wait "$lose"; then echo "Second competing submission incorrectly succeeded" >&2; exit 1; fi
 grep -q '23505' "$tmp/two"
 wait "$resume_pid"
 grep -q "\"cursor\": $((ordinal+1))" "$tmp/resume"
 test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from public.island_study_receipts where run_id='$run' and ordinal=$ordinal and id='$id1' and answer is null")" = 1
 test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select cursor from public.island_study_runs where id='$run'")" = "$((ordinal+1))"
}
race 0 d7000000-0000-4000-8000-000000000001 d7000000-0000-4000-8000-000000000001
race 1 d7000000-0000-4000-8000-000000000002 d7000000-0000-4000-8000-000000000003
test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from public.island_study_receipts where run_id='$run'")" = 2
test "$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from public.island_study_runs where adventure_id='d5000000-0000-4000-8000-000000000001'")" = 1
echo 'Two real overlapping connections: same UUID, distinct UUID on same ordinal, concurrent resume and answer minimisation passed.'
