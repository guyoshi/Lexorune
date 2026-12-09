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
