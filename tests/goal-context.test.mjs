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
