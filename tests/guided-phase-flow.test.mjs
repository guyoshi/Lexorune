import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nextGuidedStep,phaseStepKey,readPhaseSteps,savePhaseSteps} from "../src/lib/phase-steps.ts";
import {earlyPhases,studyActivities} from "../src/lib/early-island.ts";
import {oralApplication} from "../src/lib/oral-application.ts";
import {blockVocabularySafe} from "../src/lib/block-practice.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const initial={practiced:false,approved:false,due:false,oral:true,create:true,done:{oral:false,create:false}};
test("lesson, real-life application and creation precede challenge when eligible",()=>{
 assert.equal(nextGuidedStep(initial),"lesson");
 const practised={...initial,practiced:true};assert.equal(nextGuidedStep(practised),"oral");
 assert.equal(nextGuidedStep({...practised,done:{oral:true,create:false}}),"create");
 assert.equal(nextGuidedStep({...practised,done:{oral:true,create:true}}),"challenge");
 assert.equal(nextGuidedStep({...practised,oral:false,create:false}),"challenge");
 assert.equal(nextGuidedStep({...practised,approved:true}),"map");
 assert.equal(nextGuidedStep({...practised,approved:true,due:true}),"retention");
});
test("navigation checkpoint is scoped and fail-safe, not evidence",()=>{
 const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 try{const a=phaseStepKey("a","en-GB","island.greet","run"),b=phaseStepKey("a","es-ES","island.greet","run"),c=phaseStepKey("a","en-GB","island.greet","next");
 savePhaseSteps(a,{oral:true,create:false});assert.deepEqual(readPhaseSteps(a),{oral:true,create:false});assert.deepEqual(readPhaseSteps(b),initial.done);assert.deepEqual(readPhaseSteps(c),initial.done);
 data.set(a,"bad");assert.deepEqual(readPhaseSteps(a),initial.done);}finally{delete globalThis.localStorage;}
});
test("all twelve Island stages have authored oral and creation material in four variants; lexical phases teach before testing",()=>{
 const bank=JSON.parse(read("curriculum/v1/island-block-exercises.json")),all=new Set(earlyPhases.flatMap(p=>p.chunks.map(c=>c.id)));
 for(const variant of ["en-GB","en-US","es-ES","es-MX"])for(const phase of earlyPhases){
  assert.ok(oralApplication(phase.id,variant,all),phase.id);
  assert.ok(bank.some(e=>e.phase_id===phase.id&&e.target_locale===variant&&blockVocabularySafe(e,all)),phase.id);
  if(!phase.chunks.length)continue;
  const seen=new Set();for(const a of studyActivities(phase,"practice")){if(a.kind==="discover")seen.add(a.chunk.id);else assert.ok(seen.has(a.chunk.id),a.id);}
  for(const mode of ["transfer","retention"])assert.ok(studyActivities(phase,mode).every(a=>a.kind==="recall"));
 }
});
test("only one real-life step is mounted; report and AI do not clutter completion",()=>{
 const s=read("src/IslandStudy.tsx"),room=read("src/StageFlow.tsx"),voice=read("src/PronunciationPractice.tsx");
 assert.equal((s.match(/<OralApplication\b/g)??[]).length,1);assert.match(s,/<OralApplication owner=\{owner\} guided/);
 assert.match(s,/onComplete=\{hasExercises=>\{if\(hasExercises\)finishGuided\("create"\)/);
 const end=s.slice(s.indexOf("if(run.completed_at&&!feedback){"),s.indexOf("if(run.completed_at&&!feedback){")+4300);
 assert.match(end,/<StageCelebration/);assert.match(end,/<\/StageCelebration><ProductFeedback lesson phase=\{phaseId\} variant=\{variant\}\/>\{adapter\.legacyAids&&passed&&run\.mode==="transfer"&&firstApproval&&practiceId&&<LearningMemory/);assert.doesNotMatch(end,/run\.correct|spent<60|<OralApplication|setExchangeRun/);
 assert.match(room,/Agora você já consegue, por escrito/);assert.match(room,/<details key=\{c.id\}/);assert.match(voice,/softFeedback\?l\("Boa prática!"/);
});
