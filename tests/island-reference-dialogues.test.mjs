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
