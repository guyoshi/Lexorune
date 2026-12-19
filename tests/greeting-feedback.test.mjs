import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {authoredConfusion,referenceFeedback,referenceGuide,referenceAchievement,authoredLessonGuides} from "../src/lib/worlds/island/reference-feedback.ts";
const greetingFeedback=(a,v,answer,receipt)=>referenceFeedback(a,v,answer,receipt,"island.greet");
const greetingGuideLines=authoredLessonGuides["island.greet"].lines;
const greetingAchievement=(rows,authority)=>referenceAchievement("island.greet",rows,authority);
import {contextualGreetingActivities} from "../src/lib/worlds/island/greeting-activities.ts";
import {greetingManifest} from "../src/lib/worlds/island/greeting-authoring.ts";
import {authoredLexoLine,lexoFixedLines} from "../src/lib/lexo-fixed-audio.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("one confusion catalogue covers the actual greeting inventory and regional night meanings",()=>{
 for(const v of greetingManifest().variants){for(const u of v.units)assert.ok(authoredConfusion(u.id,v.language.locale));}
 assert.match(authoredConfusion("greet-night","es-MX").feedback.pt,/chegada e na despedida/);
 assert.match(authoredConfusion("greet-night","en-GB").feedback.en,/farewell/);
});
test("feedback respects the receipt, modality and unknown written aliases",()=>{
 const a=contextualGreetingActivities("en-GB","practice").find(x=>x.kind==="listen");
 const wrong=a.options.find(o=>o.id!==a.chunk.id).id;
 assert.ok(greetingFeedback(a,"en-GB",wrong,{result:"incorrect"}));
 assert.equal(greetingFeedback(a,"en-GB",wrong,{result:"correct"}),undefined);
 assert.match(greetingFeedback(a,"en-GB",a.chunk.id,{result:"correct",observed_modality:"reading"}).pt,/escuta ainda não/);
 const w=contextualGreetingActivities("es-ES","practice").find(x=>x.kind==="recall");
 assert.match(greetingFeedback(w,"es-ES","different",{result:"incorrect"}).pt,/Não foi possível confirmar/);
 assert.match(greetingFeedback(w,"es-ES","hola",{result:"correct",feedback_note:"spelling"}).pt,/grafia/);
});
test("a personal competence statement requires matched independent speaking in both functions",()=>{
 const rows=[{chunkId:"morning",result:"correct",observed_modality:"speaking",matched:true},{chunkId:"bye",result:"correct",observed_modality:"speaking",matched:true}];
 assert.equal(greetingAchievement(rows,"official"),greetingGuideLines.verified);
 for(const authority of ["preview","practice"])assert.notEqual(greetingAchievement(rows,authority),greetingGuideLines.verified);
 for(const mod of ["reading","speaking-skipped","speaking-attempt","writing"])assert.notEqual(greetingAchievement(rows.map(r=>({...r,observed_modality:mod})),"official"),greetingGuideLines.verified);
 assert.notEqual(greetingAchievement([rows[0],{...rows[1],matched:false}],"official"),greetingGuideLines.verified);
});
test("selective narration remains a closed catalogue in the actual support language",()=>{
 for(const [id,line] of Object.entries(greetingGuideLines).filter(([id])=>["intro","apply","practiceDone","verified"].includes(id))){
  assert.ok(authoredLexoLine("lesson:greet:"+id,line.pt,"pt-BR"));
  assert.ok(authoredLexoLine("lesson:greet:"+id,line.en,"en-GB"));
  assert.equal(authoredLexoLine("lesson:greet:"+id,line.pt+" Gui","pt-BR"),false);
  assert.equal(authoredLexoLine("lesson:greet:"+id,line.en,"es-MX"),false);
 }
 assert.equal(lexoFixedLines().filter(x=>x.id.startsWith("lesson:greet:")).length,8);
});
test("shared guidance uses accessible status and does not auto-advance or spend",()=>{
 const f=read("src/LessonFeedback.tsx"),g=read("src/LessonGuide.tsx"),css=read("src/lesson-guidance.css"),flow=read("src/ReferenceLessonFlow.tsx");
 assert.match(f,/role="status"/);assert.doesNotMatch(f,/setTimeout|fetch\(|onDone|onAdvance/);
 assert.match(g,/Mostrar mensagem completa/);assert.match(g,/reducedMotion/);assert.doesNotMatch(g,/fetch\(|supabase|localStorage/);
 assert.match(css,/prefers-reduced-motion/);assert.match(flow,/sendRevisionReceipt\(/);assert.match(flow,/referenceAchievement/);
});
