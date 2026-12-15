import test from "node:test";
import assert from "node:assert/strict";
import {personalisedPracticeCue} from "../src/lib/personalised-lesson-context.ts";
import {islandReferenceLessons,referenceActivities} from "../src/lib/worlds/island/reference-lessons.ts";
import {huntRound2,parseHunt} from "../src/lib/collections/sound-hunt.ts";
import {hunt2Ready,eligibleHunt2Terms,eligibleMarketOrders,observedVocabulary,marketTermRequirements} from "../src/lib/collections/game-vocabulary.ts";
import {collectionCatalogue,collectionPreviewCatalogue} from "../src/lib/collections/catalogue.ts";
const variants=["en-GB","en-US","es-ES"],goals=["travel","work","study","everyday","culture"],now=Date.parse("2026-12-15T12:00:00Z");
test("all 24 reference lessons offer an authored contextual practice opportunity in each active locale",()=>{
 for(const locale of variants)for(const lesson of islandReferenceLessons){
  const practice=referenceActivities(lesson.id,locale,"practice");
  assert.ok(practice.some(a=>goals.some(goal=>personalisedPracticeCue({goal,detail:""}, "practice",a.chunk.id,a.kind))||personalisedPracticeCue({goal:"other",detail:"",interest:"food"},"practice",a.chunk.id,a.kind)),lesson.id+" "+locale);
  for(const a of practice)for(const mode of ["transfer","retention"]){
   assert.equal(personalisedPracticeCue({goal:"travel",detail:"",interest:"food"},mode,a.chunk.id,a.kind),null);
  }
 }
});
test("Sound Hunt 2 preserves minimum distinct terms in each role and never inserts unseen distractors",()=>{
 const pool=["book","key","phone","pen","red","blue","big","small"];
 assert.ok(hunt2Ready(pool));assert.equal(hunt2Ready(pool.filter(x=>x!=="small")),false);
 assert.throws(()=>huntRound2(()=>0.5,pool.filter(x=>x!=="small")));
 const rounds=huntRound2(()=>0.5,pool);assert.equal(rounds.length,8);
 for(const r of rounds){
  assert.equal(new Set(r.options).size,4);assert.ok(r.options.includes(r.answer));
  for(const id of r.options){const {obj,color,size}=parseHunt(id);assert.ok(pool.includes(obj));assert.ok(!color||pool.includes(color));assert.ok(!size||pool.includes(size));}
 }
});
test("game vocabulary rejects future, unknown, errors and unverified composed orders",()=>{
 const known=["island-ref-book","island-ref-phone","island-ref-apple-please","island-ref-carrot-please","island-ref-chop","v-red-phone"];
 const event=(item_id,result="correct",created_at="2026-12-14T12:00:00Z")=>({item_id,result,modality:"listening",created_at});
 const events=[...known.map(id=>event(id)),event("island-ref-book","incorrect","2026-12-15T09:00:00Z"),event("island-ref-book","correct","2027-01-01T00:00:00Z"),event("unknown")];
 const observed=observedVocabulary(known,events,now);assert.ok(!observed.has("unknown"));assert.ok(!observed.has("island-ref-book"));
 assert.deepEqual(eligibleHunt2Terms("en-GB",known,events,now),{objects:["phone"],colours:[],sizes:[]});
 assert.deepEqual(eligibleHunt2Terms("es-ES",known,events,now).objects,[]);
 assert.deepEqual(eligibleMarketOrders(1,"en-GB",known,events,now),[]);
 assert.ok(marketTermRequirements(1,"en-GB").find(t=>t.key==="choppedCarrot").unresolved);
});
test("Market prototypes remain in the editorial collection only",()=>{
 assert.ok(collectionPreviewCatalogue.some(x=>x.id.startsWith("mercado-encantado-en-")));
 assert.ok(!collectionCatalogue.some(x=>x.id.startsWith("mercado-encantado-")));
});
