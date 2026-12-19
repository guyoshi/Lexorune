import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {scenarioContexts,scenarioPlace,standardContext} from "../src/lib/scenario-templates.ts";
import {standardTeachingSlots,parseTeachingSlots,parsePackOptions,parseTeachingResponse} from "../src/lib/locale-route.ts";
import {earlyPhases,studyActivities,contextualPracticePrompt,gradeActivity,target} from "../src/lib/early-island.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const manifest=JSON.parse(read("curriculum/v1/island-locale-routes.json"));
test("standard route packs are complete, stable, varied and use the exact same validator as AI",()=>{
 for(const [locale,rows] of Object.entries(manifest.routes)){const options=parsePackOptions(rows),a=standardTeachingSlots(options,"travel","synthetic:"+locale),b=standardTeachingSlots(options,"travel","synthetic:"+locale);assert.deepEqual(a,b);assert.deepEqual(parseTeachingSlots(a,options),a);assert.equal(Object.keys(a).length,options.length);const req={id:"r",world_id:"island",target_locale:locale,curriculum_version:"0.1.0"};assert.deepEqual(parseTeachingResponse(JSON.stringify({request_id:"r",world_id:"island",target_locale:locale,curriculum_version:"0.1.0",pack_version:2,slots:a}),req,options),a);assert.throws(()=>parseTeachingResponse("invalid",req,options));assert.deepEqual(parseTeachingSlots(standardTeachingSlots(options,"other","fallback"),options),standardTeachingSlots(options,"other","fallback"));}
 assert.ok(new Set(Array.from({length:30},(_,i)=>standardContext("other","island.greet","seed-"+i))).size>1);
 assert.ok(new Set(Array.from({length:30},(_,i)=>scenarioPlace("travel","seed-"+i)[0])).size===3);
 assert.deepEqual(scenarioPlace("__proto__","seed"),scenarioPlace("community","seed"));
});
test("scenario templates leave original answer keys unchanged and work in both interface languages",()=>{
 for(const phase of earlyPhases)for(const item of studyActivities(phase,"practice").filter(a=>a.kind==="recall"&&!a.skill))for(const context of scenarioContexts)for(const ui of ["pt-BR","en-GB"]){const prompt=contextualPracticePrompt(item,context,ui,"synthetic");assert.ok(prompt.trim());assert.equal(prompt,contextualPracticePrompt(item,context,ui,"synthetic"));for(const locale of Object.keys(manifest.routes))assert.equal(gradeActivity(item,locale,target(item.chunk,locale)),"correct");}
 const pack=read("src/TeachingPack.tsx");assert.match(pack,/Continuar sem IA/);assert.match(pack,/standardTeachingSlots\(options,adventure.goal,adventure.id/);
 const island=read("src/IslandStudy.tsx");assert.match(island,/const practiceSeed=run.id\+":"\+a.id/);assert.match(island,/const practiceContext=.*slot.context/);assert.match(island,/adapter\.prompt\(\{phaseId,activity:a,mode,variant,ui:locale,study,practiceContext,practiceSeed\}\)/);assert.match(read("src/lib/world-adapters.ts"),/contextualPracticePrompt\(activity,practiceContext,ui,practiceSeed\)/);assert.match(island,/contextualPracticeScene\(practiceContext,practiceSeed\)/);
});
