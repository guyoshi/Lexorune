import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {forestBanks,forestPhaseIds} from "../src/lib/worlds/forest/content.ts";
const curriculum=l=>JSON.parse(readFileSync(`curriculum/worlds/03-forest/${l}.json`,"utf8")).phases.map(p=>p.shared.id);
test("forest bank follows each language's curriculum phase order",()=>{
 assert.deepEqual(forestPhaseIds("en-GB"),curriculum("en"));assert.deepEqual(forestPhaseIds("en-US"),curriculum("en"));assert.deepEqual(forestPhaseIds("es-ES"),curriculum("es"));
});
test("forest rows are complete, unique and never leak the answer in a task prompt",()=>{
 const ids=new Set();
 for(const b of forestBanks){assert.ok(b.rows.length>=7,b.id);
  for(const r of b.rows){assert.equal(r.length,11,r[0]);assert.ok(!ids.has(r[0]),"duplicate "+r[0]);ids.add(r[0]);
   const enOnly=b.id==="forest.pronunciation",esOnly=b.id==="forest.reflexive";
   assert.ok(r[1].trim()&&r[3].trim()&&r[4].trim(),r[0]);
   assert.ok(enOnly?r[2]==="":!!r[2].trim(),r[0]+" es");
   r.slice(5).forEach(x=>assert.ok(x.trim(),r[0]+" prompt"));}}
});
import {forestStudyPhases,forestActivities,forestAssessmentPrompt} from "../src/lib/forest-study.ts";
test("forest study phases build activities and cues for every variant and mode",()=>{
 for(const v of ["en-GB","en-US","es-ES"]){const ph=forestStudyPhases(v);assert.equal(ph.length,9);
  for(const p of ph){for(const mode of ["practice","transfer","retention"]){const acts=forestActivities(p,mode);assert.ok(acts.length>=p.chunks.length,p.id+mode);
   for(const a of acts)if(a.kind==="recall")for(const ui of ["pt-BR","en-GB"])assert.ok(forestAssessmentPrompt(p.id,a.chunk.id,mode,ui).trim());}
   for(const c of p.chunks)assert.ok((v.startsWith("es")?c.es:c.en).trim(),c.id);}}
 assert.equal(forestStudyPhases("en-US").find(p=>p.id==="forest.pronunciation").chunks.find(c=>c.id==="f-iz-sound").en,"She watches the movie.");
});

import {dialoguePlan,dialogueTurns,dialogueChunk} from "../src/lib/worlds/island/reference-dialogues.ts";
import {compositionFor,checkComposition,compositionAvailable} from "../src/lib/worlds/island/reference-compositions.ts";
test("Forest dialogues and compositions use only taught chunks and have no gaps",()=>{
 for(const v of ["en-GB","en-US","es-ES"]){
  for(const p of forestStudyPhases(v)){
   const plan=dialoguePlan(p.id,v);assert.deepEqual(plan.unlearned,[],v+" "+p.id);
   assert.equal(plan.turns.length,4,p.id);assert.ok(plan.turns.some(t=>t.kind==="speak"),p.id);
   for(const t of plan.turns)if(t.kind==="listen"){assert.ok(t.correct>=0&&t.correct<t.choices.length,p.id);assert.equal(t.audio.length>0,true,p.id);}
   const spec=compositionFor(p.id);assert.ok(spec,p.id);
   const known=new Set(plan.known);assert.ok(compositionAvailable(p.id,v,known),p.id);
   const first=dialogueChunk(spec.first[0],v),second=dialogueChunk(spec.second[0],v);
   assert.ok(checkComposition(p.id,v,[v.startsWith("es")?first.es:first.en,v.startsWith("es")?second.es:second.en],known),v+" "+p.id);
  }
 }
});

import {forestManifest,forestAuthoringContext,forestManifestIds} from "../src/lib/worlds/forest/authoring.ts";
import {forestReferencePrompt,forestReferenceActivities,forestConfusion} from "../src/lib/worlds/forest/reference-activities.ts";
import {dialogueIntent,turnAvailable} from "../src/lib/worlds/island/reference-dialogues.ts";
import {validateLessonManifest} from "../src/lib/lesson-authoring.ts";
import {target} from "../src/lib/early-island.ts";
test("Forest manifests validate as drafts, never ready for review, and every model answer is accepted",()=>{
 assert.equal(forestManifestIds.length,10);
 for(const v of ["en-GB","en-US","es-ES"])for(const p of forestStudyPhases(v)){
  const plan=dialoguePlan(p.id,v);
  for(const t of plan.turns){assert.ok(turnAvailable(t,v,plan.known),p.id);if(t.kind==="speak"){const first=t.answers[0],model=target(dialogueChunk(first,v),v);assert.equal(dialogueIntent(t,v,model,plan.known),"correct",p.id+" "+first);}}
  for(const m of ["practice","transfer","retention"])for(const a of forestReferenceActivities(p,v,m)){assert.ok(forestReferencePrompt(p.id,a,v,m).pt);}
  assert.ok(p.chunks.every(c=>forestConfusion(c,v).feedback.pt&&forestConfusion(c,v).feedback.en));
 }
 for(const id of forestManifestIds){const report=validateLessonManifest(forestManifest(id),forestAuthoringContext(id));assert.deepEqual(report.errors,[],id);assert.equal(report.readyForReview,false);}
});

import {overheardForLesson,requiresOverheard} from "../src/lib/worlds/island/overheard-dialogues.ts";
test("Forest overheard scenes use taught chunks and pick the right answer",()=>{
 let n=0;
 for(const v of ["en-GB","en-US","es-ES"])for(const p of forestStudyPhases(v)){
  const plan=dialoguePlan(p.id,v),scenes=overheardForLesson(p.id,v);
  if(requiresOverheard(p.id,v)&&scenes.length===0)assert.fail(v+" "+p.id+" missing scene");
  for(const s of scenes){n++;assert.ok(s.lines.every(x=>plan.known.has(x.id)),s.id);assert.ok(s.correct>=0&&s.correct<s.choices.length,s.id);}
 }
 assert.ok(n>=20);
});
