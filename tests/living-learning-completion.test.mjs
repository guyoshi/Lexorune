import test from "node:test";
import assert from "node:assert/strict";
import {recommendContent,goalProgress} from "../src/lib/living-learning-recommendations.ts";
import {collectionCatalogue} from "../src/lib/collections/catalogue.ts";
import {itemKey} from "../src/lib/collections/model.ts";
import {capsuleOpen,capsuleSlots,validCapsule,capsuleKey} from "../src/lib/time-capsules.ts";
import {eligibleHuntPool,huntPoolReady,huntRoundForPool} from "../src/lib/collections/sound-hunt.ts";
import {personalisedPracticeCue} from "../src/lib/personalised-lesson-context.ts";
import {universalInventory} from "../scripts/universal-knowledge-inventory.mjs";
import {loadCurriculum} from "../scripts/curriculum-data.mjs";

test("recommendations preserve locale, phase prerequisites, consent and completion",()=>{
 const book=collectionCatalogue.find(x=>x.id.startsWith("lost-traveller-")&&x.locale==="en-GB");
 assert.ok(book);
 const p={goal:"travel",consent:false};
 assert.equal(recommendContent([book],"en-GB",[],p,{}).length,0);
 assert.equal(recommendContent([book],"es-ES",book.requiredPhases,p,{}).length,0);
 assert.equal(recommendContent([book],"en-GB",book.requiredPhases,p,{}).length,1);
 assert.equal(recommendContent([book],"en-GB",book.requiredPhases,{goal:"work",interest:"reading",consent:false},{}).length,0);
 assert.equal(recommendContent([book],"en-GB",book.requiredPhases,{goal:"work",interest:"reading",consent:true},{}).length,1);
 assert.equal(recommendContent([book],"en-GB",book.requiredPhases,p,{[itemKey(book)]:{completed:true}}).length,0);
});
test("initial goal recognition requires approved retained phases separated by 24 hours",()=>{
 const route=["island.need","island.location"].map(id=>({id,state:"approved"}));
 const approval=route.map(p=>({phase_id:p.id,transfer_at:"2026-12-10T09:00:00Z",retained_at:"2026-12-11T09:00:00Z"}));
 const now=new Date("2026-12-15T12:00:00Z");
 assert.ok(goalProgress("travel",route,approval,now));
 assert.equal(goalProgress("travel",route,approval.slice(1),now),null);
 assert.equal(goalProgress("travel",route,approval.map(a=>({...a,retained_at:"2026-12-10T10:00:00Z"})),now),null);
 assert.equal(goalProgress("travel",route.map(p=>({...p,state:"available"})),approval,now),null);
});
test("capsules distinguish recorded data from official level unlocks",()=>{
 const scope={user_id:"u",id:"a",target_locale:"en-GB"};
 const row={key:capsuleKey(scope,"island-start"),userId:"u",adventureId:"a",locale:"en-GB",slot:"island-start",level:"A1",createdAt:"2026-12-15T00:00:00Z",durationMs:1000,blob:new Blob(["voice"],{type:"audio/webm"})};
 assert.equal(validCapsule(row),true);
 assert.equal(validCapsule({...row,adventureId:"b"}),false);
 assert.equal(validCapsule({...row,durationMs:60000}),false);
 assert.equal(validCapsule({...row,blob:new Blob(["x"],{type:"text/plain"})}),false);
 assert.equal(capsuleSlots(false).length,1);assert.equal(capsuleSlots(true).length,2);
 assert.equal(capsuleOpen(row,[]),false);assert.equal(capsuleOpen(row,["A1"]),true);
 assert.equal(capsuleOpen({...row,level:"B1"},["A2"]),false);
});
test("variable game requires three distinct evidenced objects; excludes future, errors and locale mismatch",()=>{
 const known=["water","map","ticket","island-ref-book","island-ref-bag"];
 const event=(item_id,result="correct",created_at="2026-12-14T09:00:00Z")=>({item_id,modality:"recognition",result,created_at});
 const events=[...known.map(id=>event(id)),event("ticket","incorrect","2026-12-15T08:00:00Z"),event("ticket","correct","2027-01-01T00:00:00Z")];
 const pool=eligibleHuntPool(known,events,"en-GB",Date.parse("2026-12-15T12:00:00Z"));
 assert.deepEqual(pool,["water","map","book::","bag::"]);
 assert.ok(huntPoolReady(pool));assert.equal(huntPoolReady(["water","water","map","invented"]),false);
 assert.equal(eligibleHuntPool(known,events,"es-ES",Date.parse("2026-12-15T12:00:00Z")).includes("bag::"),false);
 assert.throws(()=>huntRoundForPool(["water","map"]));
 const rounds=huntRoundForPool(pool,()=>0.5);assert.equal(rounds.length,6);
 for(const r of rounds){assert.ok(pool.includes(r.answer));assert.equal(new Set(r.options).size,3);assert.ok(r.options.includes(r.answer));assert.ok(r.options.every(x=>pool.includes(x)));}
});
test("context changes only practice cues for authored IDs",()=>{
 const p={goal:"travel",detail:"",interest:null};
 assert.equal(personalisedPracticeCue(p,"practice","island-ref-coffee","recall")?.scene,"station");
 assert.equal(personalisedPracticeCue({...p,interest:"food"},"practice","island-ref-coffee","recall")?.scene,"bakery");
 assert.equal(personalisedPracticeCue(p,"transfer","island-ref-coffee","recall"),null);
 assert.equal(personalisedPracticeCue(p,"practice","not-authored","recall"),null);
 assert.equal(personalisedPracticeCue(undefined,"practice","island-ref-coffee","recall"),null);
});
test("universal inventory includes all planned worlds without conflating authored IDs or learner evidence",()=>{
 const data=universalInventory();assert.ok(data.authored.units.length>0);
 for(const lang of data.languages){
  const {ledger}=loadCurriculum(lang.language);
  assert.equal(lang.worlds.length,15);
  assert.equal(lang.counts.phases,ledger.worlds.reduce((n,w)=>n+w.phases.length,0));
  for(const w of lang.worlds)for(const p of w.phases)for(const f of p.plannedForms)
   for(const [locale,ids] of Object.entries(f.matchCandidates))for(const id of ids)
    assert.ok(data.authored.units.some(u=>u.id===id&&u.locale===locale));
 }
});
