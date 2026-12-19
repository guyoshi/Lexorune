import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {worldAdapters,worldAdapterById,adapterForPhase,allCoursePhases} from "../src/lib/world-adapters.ts";
import {earlyPhases,studyActivities as islandActivities,studyPrompt,contextualPracticePrompt} from "../src/lib/early-island.ts";
import {villageStudyPhases,villageActivities,villageAssessmentPrompt} from "../src/lib/village-study.ts";
import {forestStudyPhases,forestActivities,forestAssessmentPrompt} from "../src/lib/forest-study.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");

test("registry declares the three world adapters and resolves phases by prefix",()=>{
 assert.deepEqual(worldAdapters.map(a=>[a.id,a.phasePrefix]),[["island","island."],["village","village."],["forest","forest."]]);
 assert.equal(adapterForPhase("island.greet").id,"island");
 assert.equal(adapterForPhase("village.home").id,"village");
 assert.equal(adapterForPhase("forest.boss").id,"forest");
 // Unknown prefixes keep the controller's former else-branch (legacy adapter).
 assert.equal(adapterForPhase("unknown.phase"),worldAdapters[0]);
 for(const a of worldAdapters)assert.equal(worldAdapterById[a.id],a);
});

test("activity policy per world is unchanged (island adaptive, village and forest fixed)",()=>{
 // Frozen: written to island_study_runs.activity_policy and forced server-side
 // for village.%/forest.% — forest was already fixed-v1 before this refactor.
 assert.equal(worldAdapterById.island.activityPolicy,"adaptive-v1");
 assert.equal(worldAdapterById.village.activityPolicy,"fixed-v1");
 assert.equal(worldAdapterById.forest.activityPolicy,"fixed-v1");
 const controller=read("src/IslandStudy.tsx");
 assert.match(controller,/activity_policy:adapter\.activityPolicy/);
 assert.doesNotMatch(controller,/activity_policy:[^,]*"(fixed|adaptive)-v1"/);
});

test("capabilities preserve the former world branches exactly",()=>{
 const m=Object.fromEntries(worldAdapters.map(a=>[a.id,[a.referenceLessons,a.legacyAids,a.expandedPractice]]));
 assert.deepEqual(m,{island:[false,true,false],village:[true,false,true],forest:[true,false,false]});
 assert.deepEqual(worldAdapterById.forest.officialGuardian,{phaseId:"forest.boss",locales:["en-GB","en-US","es-ES"],world:"forest"});
 assert.deepEqual(worldAdapterById.island.officialGuardian,{phaseId:"island.boss",locales:["en-GB","en-US","es-ES","es-MX"]});
 assert.equal(worldAdapterById.village.officialGuardian,undefined);
 assert.equal(worldAdapterById.island.greetingGatePhase,"island.greet");
 assert.equal(worldAdapterById.island.firstLessonPhase,"island.greet");
 assert.equal(worldAdapterById.island.bossPhase,"island.boss");
 assert.deepEqual(worldAdapterById.island.revisedLessonsLocales,["en-GB","en-US","es-ES","es-MX"]);
 assert.equal(worldAdapterById.island.guardianFeedback.definition.id,"island.boss");
 assert.equal(worldAdapterById.island.guardianFeedback.readingPhase,"island.book");
 for(const id of ["village","forest"]){
  const a=worldAdapterById[id];
  assert.equal(a.greetingGatePhase,undefined);assert.equal(a.firstLessonPhase,undefined);
  assert.equal(a.bossPhase,undefined);assert.equal(a.revisedLessonsLocales,undefined);
  assert.equal(a.guardianFeedback,undefined);assert.equal(a.lexicalSets,undefined);assert.equal(a.languageNote,undefined);
 }
});

test("adapter phases, activities and prompts are identical to the former direct calls",()=>{
 for(const variant of ["en-GB","en-US","es-ES","es-MX"]){
  assert.deepEqual(allCoursePhases(variant).map(p=>p.id),
   [...earlyPhases,...villageStudyPhases(variant),...forestStudyPhases(variant)].map(p=>p.id));
 }
 const direct={island:islandActivities,village:villageActivities,forest:forestActivities};
 for(const variant of ["en-GB","es-ES"])for(const phase of allCoursePhases(variant)){
  const adapter=adapterForPhase(phase.id);
  for(const mode of ["practice","transfer","retention"]){
   assert.deepEqual(adapter.activities(phase,mode),direct[adapter.id](phase,mode),phase.id+" "+mode);
   for(const activity of adapter.activities(phase,mode).filter(a=>a.kind==="choose"||a.kind==="recall")){
    const ctx={phaseId:phase.id,activity,mode,variant,ui:"pt-BR",study:mode==="practice",practiceContext:"community",practiceSeed:"seed:"+activity.id};
    const expected=adapter.id==="village"?villageAssessmentPrompt(phase.id,activity.chunk.id,variant,mode,"pt-BR")
     :adapter.id==="forest"?forestAssessmentPrompt(phase.id,activity.chunk.id,mode,"pt-BR")
     :activity.skill?studyPrompt(activity,mode,"pt-BR"):ctx.study?contextualPracticePrompt(activity,"community","pt-BR",ctx.practiceSeed):studyPrompt(activity,mode,"pt-BR");
    assert.equal(adapter.prompt(ctx),expected,phase.id+" "+activity.id);
   }
  }
 }
});

test("controller consumes the adapter without world-name branches",()=>{
 const c=read("src/IslandStudy.tsx");
 assert.doesNotMatch(c,/"(island|village|forest)\./);
 assert.doesNotMatch(c,/startsWith\("(island|village|forest)/);
 assert.doesNotMatch(c,/\b(village|forest)\b/);
 assert.doesNotMatch(c,/VillageStageScene|village-study|forest-study|OfficialGuardian|GreetingRevisionGate|IslandRevisedLessons/);
 assert.match(c,/const adapter=adapterForPhase\(phaseId\)/);
 assert.match(c,/adapter\.prompt\(/);
 assert.match(c,/<WorldStageScene adapter=\{adapter\}/);
 assert.match(c,/<WorldRoute adapter=\{adapterForPhase\(props\.phaseId\)\}/);
 // Persisted table names are frozen and stay exactly as they were.
 for(const table of ["island_study_runs","island_study_receipts","island_block_exercises"])assert.ok(c.includes('"'+table+'"'),table);
 const views=read("src/lib/world-adapter-views.tsx");
 assert.match(views,/stageScenes:Record<string,typeof VillageStageScene>=\{village:VillageStageScene\}/);
 assert.match(views,/adapter\.officialGuardian/);
 assert.match(views,/adapter\.greetingGatePhase/);
 assert.match(views,/adapter\.revisedLessonsLocales/);
});
