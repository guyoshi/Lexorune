import test from "node:test";
import assert from "node:assert/strict";
import {capsuleWorlds,capsuleSlots,visibleCapsuleSlots,capsuleOpen} from "../src/lib/time-capsules.ts";
import {mergeJournalTimes,mergeStudySlots,studySeconds,journalPages} from "../src/lib/learning-journal.ts";
import {passportCapabilities,passportEvidence} from "../src/lib/learning-passport.ts";
import {recommendationCoverage} from "../src/lib/living-learning-recommendations.ts";
import {collectionCatalogue} from "../src/lib/collections/catalogue.ts";
import {cinemaSources} from "../src/lib/collections/cinema-sources.ts";
import {lessonManifestRegistry} from "../src/lib/lesson-manifests.ts";
import {readFileSync} from "node:fs";
test("all planned world capsules follow real exit candidates and never manufacture a level receipt",()=>{
 const catalog=JSON.parse(readFileSync("curriculum/worlds/catalog.json","utf8"));
 assert.equal(capsuleWorlds.length,15);
 assert.deepEqual(capsuleWorlds.map(w=>w[0]),catalog.worlds.map(w=>w.id));
 for(const w of capsuleWorlds){const folder=catalog.worlds.find(x=>x.id===w[0]).folder;for(const lang of ["en","es"]){const d=JSON.parse(readFileSync("curriculum/worlds/"+folder+"/"+lang+".json","utf8"));assert.equal(d.phases.at(-1).shared.id,w[1]);}}
 const slots=capsuleSlots(capsuleWorlds.map(w=>w[1]));assert.equal(slots.length,16);
 for(const slot of slots)assert.equal(capsuleOpen(slot,[]),false);
 assert.equal(visibleCapsuleSlots([], [{slot:"village-end",level:"A1"}]).length,2);
});
test("diary unions per-item and daily time without duplicate slots and excludes erroneous correct receipts",()=>{
 const base={day:"2026-12-15",kind:"games",id:"sound-hunt-en-gb:v1"};
 const times=mergeJournalTimes([{...base,slots:[100,101]}],[{...base,slots:[101,102]},{...base,kind:"cinema",slots:[102]}]);
 assert.equal(times.length,2);assert.equal(times.find(x=>x.kind==="games").slots.length,3);
 assert.deepEqual(studySeconds(mergeStudySlots({"2026-12-15":[100,101]},{"2026-12-15":[101,102]})),{"2026-12-15":15});
 const e={id:"r",item_id:"hello",modality:"writing",result:"correct",created_at:"2026-12-15T12:00:00Z",error_kind:"spelling"};
 assert.equal(journalPages([e],times,{})[0].correct.length,0);
});
test("Passport uses exact authored targets and does not infer a skill from a phase approval or future receipt",()=>{
 const manifests=lessonManifestRegistry.map(x=>x.build());
 for(const locale of ["en-GB","en-US","es-ES"]){const ids=new Set(manifests.flatMap(m=>m.variants.filter(v=>v.language.locale===locale).flatMap(v=>v.units.map(u=>u.id))));for(const c of passportCapabilities)for(const id of c.units)assert.ok(ids.has(id),locale+" "+id);}
 const now=Date.parse("2026-12-15T12:00:00Z"),route=[{id:"island.greet",state:"approved"}],approvals=[{phase_id:"island.greet",transfer_at:"2026-12-12T12:00:00Z",retained_at:"2026-12-14T12:00:00Z"}];
 const ev=(id,item_id,modality,result,created_at)=>({id,item_id,modality,result,created_at});
 assert.deepEqual(passportEvidence([],[],route,approvals,now),[]);
 const [g]=passportEvidence(["hello","bye"],[ev("a","hello","listening","correct","2026-12-14T12:00:00Z"),ev("b","hello","listening","incorrect","2026-12-15T10:00:00Z"),ev("c","bye","speaking","correct","2027-01-01T10:00:00Z"),ev("d","bye","writing","correct","2026-12-14T12:00:00Z")],route,approvals,now);
 assert.equal(g.listening,0);assert.equal(g.speaking,0);assert.equal(g.writing,1);assert.equal(g.retained,true);
});
test("recommendation coverage includes explicit empty topics and separate external counts",()=>{
 for(const locale of ["en-GB","en-US","es-ES"]){
  const rows=recommendationCoverage(collectionCatalogue,locale,cinemaSources);assert.equal(rows.length,14);
  assert.ok(rows.some(x=>x.topic==="music"&&x.count===0));assert.ok(rows.some(x=>x.topic==="books"&&x.library>0));
  for(const r of rows)assert.equal(r.count,r.library+r.cinema);
 }
 assert.equal(recommendationCoverage([],"en-GB",[]).every(x=>x.count===0&&x.external===0),true);
});
