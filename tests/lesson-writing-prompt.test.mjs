import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {islandReferenceLessons,referenceActivities,referencePrompt} from "../src/lib/worlds/island/reference-lessons.ts";
import {contextualGreetingActivities,contextualGreetingPrompt} from "../src/lib/worlds/island/greeting-activities.ts";
import {greetingActivities,greetingPrompt,compactGreetingActivities,compactGreetingPrompt} from "../src/lib/worlds/island/greet-next.ts";
import {productionCue} from "../src/lib/learning-cues.ts";
import {support} from "../src/lib/study/core.ts";
import {phaseBetaBank,phaseBetaPublicTask} from "../supabase/functions/_shared/phase-beta.ts";
const locales=["en-GB","en-US","es-ES","es-MX"],uis=["pt-BR","en-GB"],modes=["practice","transfer","retention"];
// Same-language practice (en target, en-GB interface) never repeats the answer as a translation.
const sameLanguage=(locale,ui)=>ui==="en-GB"&&locale.startsWith("en");
const meaning=(chunk,ui)=>" · "+support(chunk.meaning,ui);

test("writing steps state the authored situation and the meaning taught with the phrase",()=>{
 let steps=0;
 for(const lesson of islandReferenceLessons)for(const locale of locales)for(const mode of modes)for(const a of referenceActivities(lesson.id,locale,mode))for(const ui of uis){
  const prompt=referencePrompt(lesson.id,a,mode,ui,locale),label=[lesson.id,locale,mode,ui,a.kind,a.chunk.id].join(" ");
  if(a.kind!=="recall"){assert.ok(!prompt.endsWith(meaning(a.chunk,ui)),"only writing steps add the meaning: "+label);continue;}
  steps++;
  if(sameLanguage(locale,ui))assert.ok(!prompt.endsWith(meaning(a.chunk,ui)),label);
  else assert.ok(prompt.endsWith(meaning(a.chunk,ui)),label);
 }
 assert.ok(steps>0,"reference lessons keep graded writing steps");
});

test("greeting writing steps name the situation and the taught meaning; choices never announce the phrase",()=>{
 for(const locale of locales)for(const mode of modes)for(const a of contextualGreetingActivities(locale,mode))for(const ui of uis){
  const prompt=contextualGreetingPrompt(locale,mode,a,ui),label=[locale,mode,ui,a.kind,a.chunk.id].join(" ");
  if(a.kind==="recall"){if(sameLanguage(locale,ui))assert.ok(!prompt.includes(" · "),label);else assert.ok(prompt.endsWith(meaning(a.chunk,ui)),label);}
  else assert.ok(!prompt.includes(" · "),"reading and listening prompts stay situational: "+label);
 }
 for(const locale of locales)for(const mode of modes)for(const [bank,prompt] of [[greetingActivities,greetingPrompt],[compactGreetingActivities,compactGreetingPrompt]])for(const a of bank(locale,mode))for(const ui of uis){
  const text=prompt(locale,mode,a,ui),label=[locale,mode,ui,a.kind,a.chunk.id].join(" ");
  if(a.kind==="recall"){if(!sameLanguage(locale,ui))assert.ok(text.endsWith(meaning(a.chunk,ui)),label);}
  else assert.ok(!text.endsWith(meaning(a.chunk,ui)),label);
 }
});

test("production cue keeps inserted review items and same-language practice free of translation",()=>{
 const chunk=referenceActivities("island.name.1","es-ES","practice").find(a=>a.chunk.id==="island-ref-are-ana").chunk;
 assert.equal(productionCue(chunk,"es-ES","pt-BR","x"),"x"+meaning(chunk,"pt-BR"));
 assert.equal(productionCue(chunk,"es-ES","en-GB","x"),"x"+meaning(chunk,"en-GB"));
 assert.equal(productionCue(chunk,"en-GB","en-GB","x"),"x");
 assert.equal(productionCue({...chunk,id:"island-ref-freq-01"},"es-ES","pt-BR","x"),"x");
});

test("official phase challenge writing tasks reuse the clarified prompt",()=>{
 const greeting=phaseBetaBank("island.greet","es-ES","transfer").find(t=>t.modality==="writing");assert.ok(greeting);
 const g=phaseBetaPublicTask(greeting,0,"es-ES","transfer").prompt;
 assert.ok(g.pt.endsWith(meaning(greeting.activity.chunk,"pt-BR")),g.pt);
 assert.ok(g.en.endsWith(meaning(greeting.activity.chunk,"en-GB")),g.en);
 const lesson=phaseBetaBank("island.courtesy","es-ES","retention").find(t=>t.modality==="writing"&&t.activity.chunk.id==="island-ref-welcome");assert.ok(lesson);
 const p=phaseBetaPublicTask(lesson,0,"es-ES","retention").prompt;
 assert.match(p.pt,/Responda\./);assert.ok(p.pt.endsWith(meaning(lesson.activity.chunk,"pt-BR")),p.pt);
 assert.ok(p.en.endsWith(meaning(lesson.activity.chunk,"en-GB")),p.en);
});

test("personalised writing prompts in the lesson flow reuse the production cue",()=>{
 const flow=readFileSync(new URL("../src/ReferenceLessonFlow.tsx",import.meta.url),"utf8");
 assert.match(flow,/import \{comprehensionCue,productionCue\} from "\.\/lib\/learning-cues"/);
 assert.match(flow,/const cueText=\(value:string\)=>a\.kind==="recall"\?productionCue\(a\.chunk,variant,locale,value\):value;/);
 assert.match(flow,/\{personalCue\?cueText\(l\(personalCue\.pt,personalCue\.en\)\):revisionPrompt\(run,a,locale\)\}/);
});
