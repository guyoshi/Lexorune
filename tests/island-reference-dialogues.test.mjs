import {referenceCompositions,checkComposition} from "../src/lib/worlds/island/reference-compositions.ts";
import {referenceUnits} from "../src/lib/worlds/island/reference-units.ts";
import {target} from "../src/lib/early-island.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {islandDialogues,dialogueChunk,taughtDialogueIds} from "../src/lib/worlds/island/reference-dialogues.ts";
import {islandReferenceLessons} from "../src/lib/worlds/island/reference-lessons.ts";
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("dialogue coverage and prior teaching "+locale,()=>{
 const ids=["island.greet",...islandReferenceLessons.map(l=>l.id)];
 assert.equal(Object.keys(islandDialogues).length,24);
 for(const id of ids){const known=taughtDialogueIds(id,locale),turns=islandDialogues[id];assert.equal(turns.length,2,id);
  for(const t of turns){for(const key of [...t.audio,...(t.kind==="speak"?t.answers:[])])assert.ok(known.has(dialogueChunk(key,locale).id),id+":"+key);
   if(t.kind==="listen")assert.ok(t.correct>=0&&t.correct<t.choices.length);
  }
 }
});

test("each fresh unit has separate contexts",()=>{for(const u of referenceUnits){assert.notEqual(u.transfer.pt,u.retention.pt,u.chunk.id);assert.notEqual(u.transfer.en,u.retention.en,u.chunk.id);}});
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("cumulative creation "+locale,()=>{
 for(const [id,spec] of Object.entries(referenceCompositions)){const known=taughtDialogueIds(id,locale);
  for(const key of [...spec.first,...spec.second])assert.ok(known.has(dialogueChunk(key,locale).id),id+":"+key);
  const a=spec.first[0],b=spec.second.find(k=>!spec.distinct||k!==a);
  assert.ok(b,id);assert.ok(checkComposition(id,locale,[target(dialogueChunk(a,locale),locale),target(dialogueChunk(b,locale),locale)]),id);
  assert.equal(checkComposition(id,locale,["",""]),false);
 }
});
