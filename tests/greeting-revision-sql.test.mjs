import test from "node:test";
import assert from "node:assert/strict";
import {legacySeedRows,verifyLegacyGreetingSeed,candidateGreetingKeys,candidateInsertSQL,experimentSQL} from "../scripts/greeting-revision-sql.mjs";
test("legacy seed agrees with resolver across four locales; self reports retain trigger semantics",()=>{
 assert.deepEqual(verifyLegacyGreetingSeed(),{graded:60,ungraded:24,total:84});
 const rows=legacySeedRows();
 const changed=rows.map(r=>r.kind==="recall"?{...r,en:["forged"]}:r);
 assert.throws(()=>verifyLegacyGreetingSeed(changed),/legacy answers mismatch/);
 assert.throws(()=>verifyLegacyGreetingSeed(rows.slice(1)),/legacy mode size/);
});
test("complete candidate bank, deterministic offline import, no overlap or activation",()=>{
 const keys=candidateGreetingKeys();
 assert.equal(keys.length,182);
 for(const loc of ["en-GB","en-US","es-ES","es-MX"])for(const mode of ["practice","transfer","retention"]){
  const k=keys.filter(r=>r.target_locale===loc&&r.mode===mode),n=loc.startsWith("en")?7:6;
  assert.equal(k.length,n*(mode==="practice"?5:1));
  assert.deepEqual(k.map(r=>r.ordinal),[...k.keys()]);
  assert.ok(k.every(r=>r.content_revision==="greet-core-candidate-1"&&r.route_version==="0.1.0"));
 }
 const sql=candidateInsertSQL();
 assert.equal(sql,candidateInsertSQL());
 assert.equal(sql.split("\n").filter(l=>l.startsWith("('")).length,182);
 assert.match(sql,/I''m|Que tengas|que tengas/);
 const exp=experimentSQL();
 assert.ok(exp.includes(sql));
 assert.ok(!exp.includes("-- IMPORT_CANDIDATE_GREETING_KEYS"));
 assert.match(exp,/begin;/);
 assert.match(exp,/rollback;\s*$/);
 assert.doesNotMatch(exp,/^commit;/mi);
 assert.throws(()=>experimentSQL("begin;\nrollback;"),/unexpected SQL experiment template/);
});

import {buildGreetingFixture} from "../scripts/greeting-sql-fixture.mjs";
test("fixture generator preserves SQL dollar quoting and rollback boundary",()=>{
 const sql=buildGreetingFixture();
 assert.ok(sql.includes("do $$\nbegin\n if exists(select s.* from public.fixture_legacy_snapshot"));
 assert.doesNotMatch(sql,/^do \$\s*$/m);
 assert.equal(sql.match(/^rollback;$/gm)?.length,1);
 assert.ok(sql.includes("create trigger grade_island_receipt"));
 assert.ok(sql.includes("experiment failed to roll back"));
});

import {candidateEngineSQL} from "../scripts/greeting-candidate-engine.mjs";
test("candidate engine preserves legacy entry points and scopes evidence to the persisted revision",()=>{
 const sql=candidateEngineSQL();
 assert.ok(sql.includes("new.content_revision:='legacy-'||v_version"));
 assert.ok(sql.includes("revision practice required"));
 assert.ok(sql.includes("revision retention not due"));
 assert.ok(sql.includes("legacy retention not due"));
 assert.ok(sql.includes("granted_route_access"));
 assert.ok(sql.includes("and k.content_revision=v_run.content_revision"));
 assert.ok(sql.includes("on conflict do nothing returning true into v_granted"));
 assert.ok(sql.includes("SECURITY DEFINER"));
 assert.throws(()=>candidateEngineSQL("unrecognised source"),/missing legacy engine/);
 const fixture=buildGreetingFixture();
 assert.ok(fixture.includes("candidate unlock counted as legacy transfer"));
 assert.ok(fixture.includes("legacy run failed with candidate engine installed"));
});

import {buildFullStackGreetingFixture} from "../scripts/greeting-full-stack-fixture.mjs";
test("full stack fixture uses actual pack and reset APIs and a single rollback transaction",()=>{
 const sql=buildFullStackGreetingFixture();
 assert.equal(sql.match(/^begin;$/gm)?.length,1);
 assert.equal(sql.match(/^rollback;$/gm)?.length,1);
 assert.doesNotMatch(sql,/^do \$\s*$/m);
 assert.ok(sql.includes("fresh empty database required"));
 assert.ok(sql.includes("explicit disposable fixture marker required"));
 assert.ok(sql.includes("unpacked practice accepted"));
 assert.ok(sql.includes("disabled village pack accepted"));
 assert.ok(sql.includes("insert into public.world_teaching_packs"));
 assert.ok(sql.includes("lexorune_reset_my_data('RESET_LEXORUNE')"));
 assert.ok(sql.includes("full stack fixture rollback failed"));
 assert.equal(sql.match(/insert into public.adventures\(/g)?.length,1);
 assert.doesNotMatch(sql,/create function auth\.uid/);
});

import {greetingClientStartSQL} from "../scripts/greeting-client-start-sql.mjs";
test("explicit client contract isolates legacy tables and exposes only owner-checked run metadata",()=>{
 const sql=greetingClientStartSQL();
 assert.ok(sql.includes("if new.content_revision is null then"));
 assert.ok(sql.includes("requested revision unavailable"));
 assert.ok(sql.includes("alter policy \"owner reads study runs\""));
 assert.ok(sql.includes("alter policy \"owner records study receipts\""));
 assert.ok(sql.includes("security invoker set search_path=''"));
 assert.ok(sql.includes("and user_id=auth.uid() for update"));
 assert.ok(sql.includes("completed_at is null for update"));
 assert.doesNotMatch(sql,/grant insert\(content_revision\)/i);
 assert.ok(buildGreetingFixture().includes("old client saw candidate run"));
 assert.ok(buildGreetingFixture().includes("blocked direct submission mutated run"));
});

test("receipt API is write-once and scoped recovery never takes an answer",()=>{
 for(const sql of [buildGreetingFixture(),buildFullStackGreetingFixture()]){
  assert.ok(sql.includes("receipt already submitted; recover by id"));
  assert.ok(sql.includes("conflicting answer accepted"));
  assert.ok(sql.includes("raw answer retained"));
  assert.ok(sql.includes("foreign receipt leaked"));
  assert.ok(sql.includes("legacy access mistaken for candidate evidence"));
  assert.match(sql,/create function public\.lexorune_get_greeting_receipt_v1\([^\n]*p_step_id text\)/);
  assert.doesNotMatch(sql,/create function public\.lexorune_get_greeting_receipt_v1\([^\n]*p_answer/);
 }
});

import {buildGreetingPilotPackage} from "../scripts/greeting-pilot-package.mjs";
test("reviewable install package is disabled by default and has no fixture enrollment",()=>{
 const sql=buildGreetingPilotPackage();
 assert.equal(sql.match(/^begin;$/gm)?.length,1);
 assert.equal(sql.match(/^commit;$/gm)?.length,1);
 assert.doesNotMatch(sql,/^rollback;$/m);
 assert.doesNotMatch(sql,/d[1-7]000000-0000-4000-8000/);
 assert.doesNotMatch(sql,/update lexorune_private\.phase_content_revisions set enabled=true/i);
 assert.ok(sql.includes("candidate unexpectedly active"));
 assert.ok(sql.includes("lexorune_greeting_history_v1"));
 assert.ok(sql.includes("lexorune_submit_greeting_v1"));
});
