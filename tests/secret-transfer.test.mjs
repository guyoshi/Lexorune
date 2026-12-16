import test from "node:test";
import assert from "node:assert/strict";
import {extraCatalogue,extraReviewReadyAt} from "../src/lib/expression-extras.ts";
import {planLessonReview} from "../src/lib/review.ts";
import {dueSounds} from "../src/lib/phonetic-discovery.ts";
import {npcCatalogue} from "../src/lib/npc/catalogue.ts";
import {newNpcState} from "../src/lib/npc/model.ts";
import {dialogueView} from "../src/lib/npc/engine.ts";

test("Every observed Island item is eligible after one day, independently of other discoveries",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
  const entries=extraCatalogue(locale).filter(e=>e.stageId.startsWith("island."));
  assert.equal(entries.length,12);
  for(const {id} of entries){
   const events=[{id:"initial",item_id:id,modality:"recognition",result:"correct",created_at:"2026-01-01T00:00:00Z"}];
   const due=extraReviewReadyAt(events,new Date("2026-01-03")).get(id);
   assert.equal(due,Date.parse("2026-01-02"));
   const has=t=>planLessonReview([id,"hello"],events,new Date(t),5).some(e=>e.item_id===id&&e.modality==="recognition");
   assert.equal(has(due-1),false);
   assert.equal(has(due),true);
  }
 }
});
test("Sound recall ignores missing audio and changes examples on transfer",()=>{
 const now=Date.parse("2026-01-02");
 const profile={revealed:true,perception:["theta","eth","kit-fleece"].map(skill=>({skill,at:"2026-01-01",result:"correct"}))};
 assert.equal(dueSounds("en-GB",profile,now-1).length,0);
 assert.deepEqual(dueSounds("en-GB",profile,now).map(c=>c.words[0]),["thank","they","sit"]);
 assert.equal(dueSounds("es-ES",profile,now).length,0);
 profile.perception[2].result="incorrect";
 assert.equal(dueSounds("en-GB",profile,now)[2].words[0],"ship");
 profile.perception[2].result="unavailable";
 assert.equal(dueSounds("en-GB",profile,now).length,2);
});
test("A resident uses Welcome only after the matching discovery in this locale",()=>{
 const c={adventureId:"a",locale:"en-GB",residents:["rabbit"],time:"day",evidence:["island.greet","island.name"]};
 const line=knownItems=>dialogueView(npcCatalogue,"rabbit.hello",newNpcState("a",c.locale),{...c,knownItems}).phrase;
 assert.match(line(["extra-en-gb-03-3"]),/^Welcome!/);
 assert.match(line(["extra-en-us-03-3"]),/^Hello!/);
});