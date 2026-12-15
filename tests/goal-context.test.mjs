import test from "node:test";import assert from "node:assert/strict";
import {goalSubs,goalSubCode,encodeGoalSub,goalFreeText,goalLexoLine} from "../src/lib/goal-context.ts";
test("goal sub-category round trip",()=>{
 for(const [g,subs] of Object.entries(goalSubs))for(const s of subs){
  const d=encodeGoalSub(s.code);assert.equal(goalSubCode(g,d),s.code);assert.equal(goalFreeText(d),"");
  assert.ok(goalLexoLine(g,d,"pt-BR"));assert.ok(goalLexoLine(g,d,"en-GB"));assert.ok(d.length<=240);}
});
test("invalid or foreign codes and free text",()=>{
 assert.equal(goalSubCode("travel","cat:interview"),null);
 assert.equal(goalSubCode("travel","trabalhar em hotel"),null);
 assert.equal(goalFreeText("trabalhar em hotel"),"trabalhar em hotel");
 assert.equal(goalLexoLine("other","cat:x","pt-BR"),null);
});
import {readFileSync,readdirSync,statSync} from "node:fs";import {join} from "node:path";
function walk(d,out=[]){for(const n of readdirSync(d)){const p=join(d,n);if(statSync(p).isDirectory())walk(p,out);else if(/\.(ts|tsx)$/.test(n))out.push(p);}return out;}
test("name and category code never reach AI payloads, answer keys or server grading",()=>{
 const files=[...walk("supabase/functions"),"src/lib/ai-exchange.ts","src/TeachingPack.tsx","src/WorldPackDraft.tsx","src/SessionExchange.tsx"];
 for(const f of files){const t=readFileSync(f,"utf8");
  assert.ok(!/learner-voice|goal-context|addressLearner|useLearnerName/.test(t),f+" must not use the learner name or category code");
  assert.ok(!/["'`]cat:/.test(t),f+" must not read category codes");}
});
