import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {earlyPhases,studyActivities,gradeActivity,target,readingText,studyPrompt} from "../src/lib/early-island.ts";
import {comprehensionCue,recallCue,reviewOptions,normalCue} from "../src/lib/learning-cues.ts";
import {taughtChunkExamples,chunkPattern} from "../src/lib/chunk-patterns.ts";
import {extraStages,extraLocales,extraCatalogue,extraChoiceSet,extraItems} from "../src/lib/expression-extras.ts";
import {blockVocabularySafe,planBlocks} from "../src/lib/block-practice.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const bank=JSON.parse(read("curriculum/v1/island-block-exercises.json"));
const route=JSON.parse(read("curriculum/v1/island-locale-routes.json")).routes;
const modes=["practice","transfer","retention"];
const chunks=earlyPhases.flatMap(p=>p.chunks);
test("complete authored alpha matrix: every base exercise, variant, support language and grading branch",()=>{
 let count=0;
 for(const v of extraLocales){let local=0;for(const p of earlyPhases)for(const mode of modes){const seen=new Set();for(const a of studyActivities(p,mode)){local++;count++;assert.ok(!seen.has(a.id),a.id);seen.add(a.id);for(const ui of ["pt-BR","en-GB"]){assert.ok(studyPrompt(a,mode,ui).trim());if(a.kind==="listen"){const labels=a.options.map(c=>normalCue(comprehensionCue(c,v,ui)));assert.equal(new Set(labels).size,labels.length,a.id);if(ui==="en-GB"&&v.startsWith("en"))assert.notEqual(normalCue(comprehensionCue(a.chunk,v,ui)),normalCue(target(a.chunk,v)),a.id);}}
 const ungraded=a.kind==="discover"||a.kind==="repeat",choice=a.kind==="choose"||a.kind==="listen";assert.equal(gradeActivity(a,v,choice?a.chunk.id:target(a.chunk,v)),ungraded?"ungraded":"correct",v+":"+a.id);assert.equal(gradeActivity(a,v,"__unknown__"),ungraded?"ungraded":"incorrect",a.id);if(choice)for(const o of a.options)assert.equal(gradeActivity(a,v,o.id),o.id===a.chunk.id?"correct":"incorrect",a.id+":"+o.id);}
 }assert.equal(local,303,v);}
 assert.equal(count,1212);
});
test("all 172 cumulative models remain gated by actual taught vocabulary",()=>{assert.equal(bank.length,172);for(const e of bank){assert.ok(blockVocabularySafe(e,new Set(e.required_chunks)),e.id);assert.ok(planBlocks([e],e.required_chunks,new Set([e.phase_id]),[]).length===1);assert.equal(planBlocks([e],e.required_chunks,new Set(),[]).length,0);for(const id of e.required_chunks)assert.equal(planBlocks([e],e.required_chunks.filter(x=>x!==id),new Set([e.phase_id]),[]).length,0);}});
test("live examples cannot introduce future vocabulary and retain UK/MX forms",()=>{
 const a=taughtChunkExamples("need-water","en-GB","pt-BR",new Set(["need-water","map"]));assert.deepEqual(a.map(x=>x.fixed+x.variable+x.suffix),["I need water.","I need a map."]);
 assert.equal(chunkPattern("have-water","en-GB"),"Have you got + [thing]?");assert.ok(taughtChunkExamples("have-water","en-GB","pt-BR",new Set(["have-water","map"])).every(x=>x.fixed==="Have you got "));
 assert.ok(taughtChunkExamples("ticket","es-MX","pt-BR",new Set(["ticket"])).some(x=>x.variable==="un boleto"));assert.ok(taughtChunkExamples("tired","es-ES","pt-BR",new Set(["tired"])).every(x=>!x.variable.includes("/")));
});
test("the reading branch does not assume the state phase and Mexican passages use the taught word",()=>{const p=earlyPhases.find(x=>x.id==="island.book");for(const v of extraLocales){const byId=new Map(route[v].map(x=>[x.phase_id,x]));const requirements=new Set();function visit(id){for(const g of byId.get(id).requirement_groups)for(const pre of g){if(!requirements.has(pre)){requirements.add(pre);visit(pre);}}}visit(p.id);assert.ok(!requirements.has("island.state"));for(const m of modes)for(const a of studyActivities(p,m)){const text=readingText(a,v);assert.ok(!/I'm tired|I'm fine|Estoy cansado|Estoy bien/.test(text));if(v==="es-MX")assert.ok(!text.includes("un billete"));}}});
test("every hidden expression has contextual options and review alternatives avoid interchangeable answers",()=>{let count=0;for(const v of extraLocales)for(const stage of extraStages)for(let i=0;i<extraItems(stage,v).length;i++){count++;const options=extraChoiceSet(stage,i,v);assert.equal(options.length,3);assert.equal(options.filter(x=>x.correct).length,1);for(const n of [0,1])assert.equal(new Set(options.map(x=>normalCue(x.text[n]))).size,3);}assert.equal(count,48);const bye=chunks.find(x=>x.id==="bye"),hello=chunks.find(x=>x.id==="hello");const extras=extraCatalogue("en-GB").map(({id,entry})=>({id,en:entry.phrase,es:entry.phrase,meaning:{pt:entry.meaning[0],en:entry.meaning[1]},context:{pt:entry.context[0],en:entry.context[1]},aliasesEn:[entry.phrase],aliasesEs:[entry.phrase]}));for(const mode of ["recognition","listening"]){const options=reviewOptions(bye,[bye,hello,...extras],"en-GB","en-GB",mode,"audit");assert.equal(options.filter(x=>x.id===bye.id).length,1);assert.ok(options.every(x=>!["extra-en-gb-01-1","extra-en-gb-01-2"].includes(x.id)));assert.ok(options.length>=2);}assert.notEqual(normalCue(recallCue(bye,"en-GB","en-GB")),normalCue(target(bye,"en-GB")));});
test("UI guides eligible chunk practice on resumed stages, and hidden speech panel cannot autoplay",()=>{const study=read("src/IslandStudy.tsx"),extra=read("src/ExpressionDiscovery.tsx");assert.ok(study.indexOf("if(blockOpen||practiceFinished")<study.indexOf("if(!run)return"));assert.doesNotMatch(study,/Praticar com IA \(opcional\)|<SessionExchange/);assert.match(study,/<NativeLessonAid/);assert.match(extra,/mode==="speak"\?<><div className="extra-phrase"[^>]*>[^<]*<\/div>\{!silent&&<PronunciationPractice/);assert.match(extra,/useAutoPlayback\(current&&mode==="learn"&&!showFilm&&!filmIntro/);});
