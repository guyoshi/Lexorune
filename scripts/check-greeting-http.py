"""Real JWT + PostgREST contract regression. Only a fresh disposable local Supabase."""
import json
import os
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid

assert os.environ.get("PGHOST") == "127.0.0.1"
assert os.environ.get("PGPORT") == "54322"
assert os.environ.get("PGDATABASE") == "postgres"
assert os.environ.get("PGOPTIONS") == "-c lexorune.disposable_fixture=greeting-http"
# The status file belongs to the CI runner's local stack; never print its keys.
settings = {}
for line in pathlib.Path(sys.argv[1]).read_text().splitlines():
    k, sep, v = line.partition("=")
    if sep:
        settings[k.strip()] = v.strip().strip('"')
assert settings.get("API_URL") == "http://127.0.0.1:54321", "local API URL required"
base = settings["API_URL"]
key = settings.get("ANON_KEY") or settings.get("PUBLISHABLE_KEY")
assert key, "local client key unavailable"

def sql(statement):
    result = subprocess.run(["psql", "-X", "-At", "-v", "ON_ERROR_STOP=1", "-c", statement], capture_output=True, text=True, check=True)
    return result.stdout.strip()

def request(method, path, token=None, data=None, allowed=(200,), extra=None):
    headers = {"apikey": key, "Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if extra:
        headers.update(extra)
    req = urllib.request.Request(base + path, method=method, headers=headers,
                                 data=json.dumps(data).encode() if data is not None else None)
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            status = res.status
            text = res.read().decode()
    except urllib.error.HTTPError as res:
        status = res.code
        text = res.read().decode()
    try:
        payload = json.loads(text) if text else None
    except json.JSONDecodeError:
        payload = None
    # Never print token or complete response payload.
    assert status in allowed, f"{method} {path.split('?')[0]} returned {status} (expected {allowed}) code={payload.get('code') if isinstance(payload,dict) else None}"
    return payload

def rpc(name, token, data, allowed=(200,)):
    return request("POST", "/rest/v1/rpc/" + name, token, data, allowed)

def signup(label):
    result = request("POST", "/auth/v1/signup", data={
        "email": f"greeting-fixture-{label}@example.com",
        "password": "Synthetic-local-only-27!Password"
    }, allowed=(200, 201))
    uid = str(uuid.UUID(result["user"]["id"]))
    token = result.get("access_token")
    assert token and isinstance(token, str), "local signup must return a real session"
    return uid, token

assert sql("select count(*) from auth.users") == "0", "fresh empty auth database required"
assert sql("select count(*) from lexorune_private.greeting_candidate_enrollment") == "0", "package must default disabled"
uid_a, token_a = signup("a")
uid_b, token_b = signup("b")
ad_a = "d8000000-0000-4000-8000-000000000001"
ad_b = "d8000000-0000-4000-8000-000000000002"
for uid, ad in ((uid_a, ad_a), (uid_b, ad_b)):
    sql("insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) "
        f"values('{ad}','{uid}','en','en-US','pt-BR','travel','beginner',15)")
def scope(ad):
    return {"p_adventure_id": ad, "p_target_locale": "en-US", "p_contract": "greeting-revision-v1"}

# Wait for the real PostgREST schema cache to expose the new functions.
for i in range(20):
    try:
        rpc("lexorune_greeting_status_v1", token_a, scope(ad_a), (403,))
        break
    except AssertionError:
        if i == 19:
            raise
        time.sleep(0.5)

for token, ad in ((token_a, ad_a), (token_b, ad_b)):
    request("POST", "/rest/v1/world_pack_requests", token, {"adventure_id": ad, "world_id": "village"}, (403,))
    rows = request("POST", "/rest/v1/world_pack_requests", token, {"adventure_id": ad, "world_id": "island"}, (201,), {"Prefer": "return=representation"})
    req_id = str(uuid.UUID(rows[0]["id"]))
    slots = json.loads(sql("select jsonb_object_agg(phase_id,jsonb_build_object('context','travel','phrase',phrase_options->>0)) from public.curriculum_locale_phases where target_locale='en-US' and world_id='island' and route_version='0.1.0'"))
    request("POST", "/rest/v1/world_teaching_packs", token, {"request_id": req_id, "slots": slots}, (201,))
    status = rpc("lexorune_greeting_status_v1", token, scope(ad))
    assert status["enabled"] is False and status["runs"] == [] and status["revision_evidence"] is None

# Only this disposable account is enrolled. No real accounts or hosted endpoint.
sql(f"insert into lexorune_private.greeting_candidate_enrollment values('{ad_a}'); "
    "update lexorune_private.phase_content_revisions set enabled=true where content_revision='greet-core-candidate-1' and target_locale='en-US'")
assert rpc("lexorune_greeting_status_v1", token_a, scope(ad_a))["enabled"] is True
assert rpc("lexorune_greeting_status_v1", token_b, scope(ad_b))["enabled"] is False
legacy = request("POST", "/rest/v1/island_study_runs", token_b, {"adventure_id": ad_b, "phase_id": "island.greet", "mode": "practice"}, (201,), {"Prefer": "return=representation"})[0]
assert legacy["content_revision"] == "legacy-0.1.0" and legacy["total"] == 15
run = rpc("lexorune_start_greeting_v1", token_a, {**scope(ad_a), "p_mode": "practice"})
assert run["content_revision"] == "greet-core-candidate-1" and run["total"] == 35 and run["cursor"] == 0
run_id = str(uuid.UUID(run["id"]))
assert request("GET", "/rest/v1/island_study_runs?id=eq." + run_id, token_a) == []
step = "island.greet.greet-core-candidate-1.practice.discover.hello"
receipt_id = str(uuid.uuid4())
args = {**scope(ad_a), "p_run_id": run_id, "p_revision": "greet-core-candidate-1"}
receipt_args = {**args, "p_receipt_id": receipt_id, "p_ordinal": 0, "p_step_id": step}
assert rpc("lexorune_get_greeting_receipt_v1", token_a, receipt_args) is None
request("POST", "/rest/v1/island_study_receipts", token_a, {"id": receipt_id, "run_id": run_id, "ordinal": 0, "step_id": step, "answer": "continue"}, (403,))
result = rpc("lexorune_submit_greeting_v1", token_a, {**receipt_args, "p_answer": "continue"})
assert result["receipt"]["id"] == receipt_id and result["run"]["cursor"] == 1
assert "answer" not in result["receipt"]
rpc("lexorune_submit_greeting_v1", token_a, {**receipt_args, "p_answer": "skip"}, (409,))
assert rpc("lexorune_get_greeting_receipt_v1", token_a, receipt_args) == result
rpc("lexorune_get_greeting_receipt_v1", token_b, receipt_args, (403,))
rpc("lexorune_get_greeting_run_v1", None, args, (401, 403))
assert rpc("lexorune_greeting_history_v1", token_b, scope(ad_a)) == []
history = rpc("lexorune_greeting_history_v1", token_a, scope(ad_a))
assert len(history) == 1 and history[0]["id"] == receipt_id and history[0]["content_revision"] == "greet-core-candidate-1"
request("GET", "/rest/v1/phase_revision_keys", token_a, allowed=(403, 404, 406), extra={"Accept-Profile": "lexorune_private"})
assert sql(f"select count(*) from public.island_study_receipts where id='{receipt_id}' and answer is null") == "1"
# Reset existing account-scoped learner data via the actual RPC; test the candidate cascades.
rpc("lexorune_reset_my_data", token_a, {"p_confirmation": "RESET_LEXORUNE"})
assert sql(f"select count(*) from public.adventures where id='{ad_a}'") == "0"
assert sql(f"select count(*) from public.island_study_runs where adventure_id='{ad_a}'") == "0"
assert sql(f"select count(*) from lexorune_private.greeting_candidate_enrollment where adventure_id='{ad_a}'") == "0"
assert sql(f"select count(*) from public.adventures where id='{ad_b}'") == "1"
print("Real local Auth sessions and HTTP API: pack gates, candidate/legacy isolation, write-once recovery, foreign-account denial, private key bank and reset passed.")
