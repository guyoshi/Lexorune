// Shared lesson-manifest authoring factory (Phase 4 world-skeleton
// unification). A world declares its study phases, reference activities and
// manifest strings as configuration; the manifest construction lives here
// once and produces byte-equivalent manifests to the per-world copies.
import {target} from "../../early-island.ts";
import {lessonManifestSchema,lessonEvidenceKeys} from "../../lesson-authoring.ts";
import type {LessonManifest,ManifestVariant,ManifestStep,Modality,AuthoringContext} from "../../lesson-authoring.ts";
import {exerciseTemplates,activityExerciseId,effectiveExerciseReviews} from "../../exercise-library.ts";
import {dialogueChunk,dialogueTurns,taughtDialogueIds} from "../island/reference-dialogues.ts";
import {compositionFor} from "../island/reference-compositions.ts";
import {overheardForLesson,overheardWithText} from "../island/overheard-dialogues.ts";
import {expandedManifestSteps,expandedTemplateRefs} from "../../expanded-authoring.ts";
import type {TargetLocale,EarlyActivity,EarlyPhase,StudyMode} from "../../study/core.ts";
import type {ReferenceActivities} from "./reference-activities.ts";
const locales=["en-GB","en-US","es-ES"] as const;
const t=(pt:string,en:string)=>({"pt-BR":pt,"en-GB":en});
const unique=(xs:readonly string[])=>[...new Set(xs)];
const modes=["practice","transfer","retention"] as const;
export type AuthoringConfig={
 // Display label used in error and evidence strings ("Village"/"Forest").
 label:string;
 studyPhases:(v:TargetLocale)=>EarlyPhase[];
 reference:ReferenceActivities;
 unitSource:string;
 evidenceNote:string;
 assessmentEngine:string;
 sources:readonly string[];
};
export function makeAuthoring(config:AuthoringConfig){
 const {studyPhases,reference}=config;
 const manifestIds=unique(locales.flatMap(v=>studyPhases(v).map(p=>p.id)));
 const targets=(id:string)=>locales.filter(v=>studyPhases(v).some(p=>p.id===id));
 function phase(id:string,v:TargetLocale){const p=studyPhases(v).find(p=>p.id===id);if(!p)throw Error("Unknown "+config.label+" phase "+id);return p;}
 function variant(id:string,v:TargetLocale):ManifestVariant{
  const p=phase(id,v);
  const pre=[...taughtDialogueIds(id,v)].filter(k=>!p.chunks.some(c=>c.id===k));
  const units=p.chunks.map(c=>({id:c.id,form:target(c,v),meaning:t(c.meaning.pt,c.meaning.en),function:t(c.context.pt,c.context.en),senses:["authored-function"],source:config.unitSource,classification:"core" as const,aliases:unique([target(c,v),...(v.startsWith("es")?c.aliasesEs:c.aliasesEn)])}));
  const step=(a:EarlyActivity,mode:StudyMode):ManifestStep=>{
   const mods:Modality[]=a.kind==="discover"?["reading","listening"]:a.kind==="repeat"?mode==="practice"?["listening","speaking"]:["speaking"]:a.kind==="listen"?["listening"]:a.kind==="choose"?["reading"]:["writing"];
   const template=exerciseTemplates.find(x=>x.id===activityExerciseId(a.kind,mode));
   return {id:a.id,stage:mode==="practice"?"learn":mode==="transfer"?"challenge":"retention",purpose:mode==="transfer"?"assessment":a.kind==="discover"?"exposure":"practice",chunkIds:unique([a.chunk.id,...a.options.map(o=>o.id)]),introduces:a.kind==="discover"?[a.chunk.id]:[],modalities:mods,prompt:t(reference.prompt(id,a,v,mode).pt,reference.prompt(id,a,v,mode).en),context:reference.scene(id),template:template?{id:template.id,version:template.version,binding:"planned"}:null,rubric:t("Distinguir resposta confirmada, leitura alternativa e tentativa sem evidência.","Distinguish confirmed response, reading alternative and unassessed attempt."),answers:a.kind==="discover"||a.kind==="repeat"&&mode==="practice"?[]:a.kind==="listen"||a.kind==="choose"?[a.chunk.id]:unique(v.startsWith("es")?a.chunk.aliasesEs:a.chunk.aliasesEn),fallback:a.kind==="listen"?"reading-unassessed":a.kind==="repeat"?"unassessed":"none",fallbackGrantsMastery:false};
  };
  const extras=expandedManifestSteps(id,v);
  const canonical=(ids:readonly string[])=>unique(ids.map(k=>dialogueChunk(k,v).id));
  const overheard:ManifestStep[]=overheardForLesson(id,v).map(d=>({id:id+".overheard."+d.id,stage:"learn",purpose:"practice",chunkIds:unique(d.lines.map(x=>x.id)),introduces:[],modalities:overheardWithText(id,v)?["listening","reading"]:["listening"],prompt:t(d.question.pt,d.question.en),context:"two-speaker-guided",template:null,rubric:t("Distinguir leitura apoiada e escuta independente.","Distinguish supported reading and independent listening."),answers:unique([d.choices[d.correct].pt,d.choices[d.correct].en]),fallback:"unassessed",fallbackGrantsMastery:false}));
  const real:ManifestStep[]=dialogueTurns(id).map((d,i)=>({id:id+".dialogue."+i,stage:"real-life",purpose:"practice",chunkIds:canonical([...d.audio,...(d.kind==="speak"?d.answers:[])]),introduces:[],modalities:d.kind==="listen"?["listening"]:d.audio.length?["listening","speaking"]:["speaking"],prompt:t(d.cue.pt,d.cue.en),context:reference.scene(id)+":turn-"+i,template:{id:"situational-conversation",version:1,binding:"integrated"},rubric:t("Resposta contextual de prévia; ausência de áudio ou reconhecimento não comprova domínio.","Contextual preview response; absent audio or recognition does not establish mastery."),answers:d.kind==="speak"?canonical(d.answers):[d.choices[d.correct]],fallback:d.audio.length?"reading-unassessed":"unassessed",fallbackGrantsMastery:false}));
  const spec=compositionFor(id);
  const creation:ManifestStep={id:id+".creation",stage:"create",purpose:"practice",chunkIds:canonical([...spec.first,...spec.second]),introduces:[],modalities:["writing"],prompt:t(spec.cue.pt,spec.cue.en),context:reference.scene(id),template:{id:"combine-chunks",version:1,binding:"integrated"},rubric:t("Duas falas; comparação neutra fora das alternativas confirmadas.","Two utterances; neutral comparison outside confirmed alternatives."),answers:canonical([...spec.first,...spec.second]),fallback:"none",fallbackGrantsMastery:false};
  const celebrate:ManifestStep={id:id+".celebration",stage:"celebration",purpose:"transition",chunkIds:[],introduces:[],modalities:[],prompt:t("Prática concluída!","Practice complete!"),context:"transition",template:null,rubric:t("Sem concessão de domínio.","No mastery awarded."),answers:[],fallback:"none",fallbackGrantsMastery:false};
  return {language:{locale:v,script:"Latn",direction:"ltr",input:"direct",normalisation:"NFC",segmentation:"word",readingSupport:"none",answerPolicy:"src/lib/study/core.ts#normaliseStudyAnswer"},prerequisiteChunks:pre,units,steps:[...reference.activities(p,v,"practice").map(a=>step(a,"practice")),...overheard,...real,creation,...extras,celebrate,...reference.activities(p,v,"transfer").map(a=>step(a,"transfer")),...reference.activities(p,v,"retention").map(a=>step(a,"retention"))],media:units.map(u=>({chunkId:u.id,sense:u.senses[0],audio:{status:"pending",phrase:u.form,role:"man-1",reference:"src/lib/audio-key.ts#courseAudioKey"},video:{status:"missing",reference:"",rights:"pending",accent:"pending",context:"pending",playback:"pending",fallback:"scene:"+id}})),confusions:p.chunks.map(c=>{const x=reference.confusion(c,v);return {chunkId:c.id,trigger:t(x.trigger.pt,x.trigger.en),feedback:t(x.feedback.pt,x.feedback.en),retry:t(x.retry.pt,x.retry.en),status:"integrated" as const};}),voices:["man-1","man-2","man-3","woman-1","woman-2","woman-3","lexo"].map(role=>({role,locale:v,status:"pending" as const,reference:"assets/voices/voice-cast.json"})),evidence:Object.fromEntries(lessonEvidenceKeys.map(k=>[k,{status:"pending",reference:"",note:config.evidenceNote}])) as ManifestVariant["evidence"]};
 }
 function manifest(id:string):LessonManifest{
  const vs=targets(id),p=phase(id,vs[0]);
  return {schema:lessonManifestSchema,manifestVersion:1,lessonId:id,revision:reference.revision,state:"draft",level:"A1",objective:t(p.objective.pt,p.objective.en),interfaceLocales:["pt-BR","en-GB"],targetLocales:[...vs],prerequisiteLessons:unique(vs.flatMap(v=>{const ps=studyPhases(v);return ps.slice(0,ps.findIndex(x=>x.id===id)).map(x=>x.id);})),adaptation:t("Reforço opcional após ensino confirmado.","Optional reinforcement after confirmed teaching."),dailyReview:t("Revisão após 24 horas.","Review after 24 hours."),assessment:{engine:config.assessmentEngine,status:"preview",officialChallenges:1,separateIntentAndPronunciation:true,inconclusiveIsMastery:false,retentionHours:24},lexo:{status:"draft",guidance:t(p.objective.pt,p.objective.en),achievement:t("Conquista exige evidência independente.","Achievement requires independent evidence."),selectiveVoice:true},sources:[...config.sources],variants:vs.map(v=>variant(id,v))};
 }
 function authoringContext(id:string):AuthoringContext{
  const vs=targets(id);
  return {templates:[...exerciseTemplates,...expandedTemplateRefs],reviews:effectiveExerciseReviews(),expectedTargets:vs,expectedInterfaces:["pt-BR","en-GB"],expectedPrerequisiteChunks:Object.fromEntries(vs.map(v=>[v,[...taughtDialogueIds(id,v)].filter(k=>!phase(id,v).chunks.some(c=>c.id===k))])),expectedUnits:Object.fromEntries(vs.map(v=>[v,phase(id,v).chunks.map(c=>c.id)])),expectedRuntimeSteps:Object.fromEntries(vs.map(v=>[v,modes.flatMap(m=>reference.activities(phase(id,v),v,m).map(a=>a.id))]))};
 }
 return {manifestIds,manifest,authoringContext};
}
