import {villageStudyPhases,villageActivities,villageAssessmentPrompt} from "../../village-study.ts";
import {target} from "../../early-island.ts";
import {lessonManifestSchema,lessonEvidenceKeys} from "../../lesson-authoring.ts";
import type {LessonManifest,ManifestVariant,ManifestStep,Modality,AuthoringContext} from "../../lesson-authoring.ts";
import {exerciseTemplates,activityExerciseId,effectiveExerciseReviews} from "../../exercise-library.ts";
import {expandedManifestSteps,expandedTemplateRefs} from "../../expanded-authoring.ts";
import type {TargetLocale,EarlyActivity,StudyMode} from "../../study/core.ts";
const locales=["en-GB","en-US","es-ES"] as const;
const t=(pt:string,en:string)=>({"pt-BR":pt,"en-GB":en});
const unique=(xs:readonly string[])=>[...new Set(xs)];
const modes=["practice","transfer","retention"] as const;
export const villageManifestIds=unique(locales.flatMap(v=>villageStudyPhases(v).map(p=>p.id)));
const targets=(id:string)=>locales.filter(v=>villageStudyPhases(v).some(p=>p.id===id));
function phase(id:string,v:TargetLocale){const p=villageStudyPhases(v).find(p=>p.id===id);if(!p)throw Error("Unknown Village phase "+id);return p;}
function variant(id:string,v:TargetLocale):ManifestVariant{
 const p=phase(id,v);
 const units=p.chunks.map(c=>({id:c.id,form:target(c,v),meaning:t(c.meaning.pt,c.meaning.en),function:t(c.context.pt,c.context.en),senses:["authored-function"],source:"src/lib/village-study.ts",classification:"core" as const,aliases:unique([target(c,v),...(v.startsWith("es")?c.aliasesEs:c.aliasesEn)])}));
 const step=(a:EarlyActivity,mode:StudyMode):ManifestStep=>{
  const mods:Modality[]=a.kind==="discover"?["reading","listening"]:a.kind==="repeat"?["listening","speaking"]:a.kind==="listen"?["listening"]:a.kind==="choose"?["reading"]:["writing"];
  const template=exerciseTemplates.find(x=>x.id===activityExerciseId(a.kind,mode));
  return {id:a.id,stage:mode==="practice"?"learn":mode==="transfer"?"challenge":"retention",purpose:mode==="transfer"?"assessment":a.kind==="discover"?"exposure":"practice",chunkIds:unique([a.chunk.id,...a.options.map(o=>o.id)]),introduces:a.kind==="discover"?[a.chunk.id]:[],modalities:mods,prompt:t(villageAssessmentPrompt(id,a.chunk.id,v,mode,"pt-BR"),villageAssessmentPrompt(id,a.chunk.id,v,mode,"en-GB")),context:id,template:template?{id:template.id,version:template.version,binding:"planned"}:null,rubric:t("Distinguir resposta confirmada, leitura alternativa e tentativa sem evidência.","Distinguish confirmed response, reading alternative and unassessed attempt."),answers:a.kind==="discover"||a.kind==="repeat"?[]:a.kind==="listen"||a.kind==="choose"?[a.chunk.id]:unique(v.startsWith("es")?a.chunk.aliasesEs:a.chunk.aliasesEn),fallback:a.kind==="listen"?"reading-unassessed":a.kind==="repeat"?"unassessed":"none",fallbackGrantsMastery:false};
 };
 const extras=expandedManifestSteps(id,v);
 const cue=p.chunks.find(c=>!c.id.startsWith("v-letter-")&&!c.id.startsWith("v-number-"))??p.chunks[0];
 const real:ManifestStep={id:id+".real-life",stage:"real-life",purpose:"practice",chunkIds:[cue.id],introduces:[],modalities:["speaking"],prompt:t(villageAssessmentPrompt(id,cue.id,v,"transfer","pt-BR"),villageAssessmentPrompt(id,cue.id,v,"transfer","en-GB")),context:id,template:{id:"oral-recall",version:1,binding:"planned"},rubric:t("Recuperação oral contextual; reconhecimento não é pronúncia.","Contextual oral recall; recognition is not pronunciation."),answers:unique(v.startsWith("es")?cue.aliasesEs:cue.aliasesEn),fallback:"unassessed",fallbackGrantsMastery:false};
 const celebrate:ManifestStep={id:id+".celebration",stage:"celebration",purpose:"transition",chunkIds:[],introduces:[],modalities:[],prompt:t("Prática concluída!","Practice complete!"),context:"transition",template:null,rubric:t("Sem concessão de domínio.","No mastery awarded."),answers:[],fallback:"none",fallbackGrantsMastery:false};
 return {language:{locale:v,script:"Latn",direction:"ltr",input:"direct",normalisation:"NFC",segmentation:"word",readingSupport:"none",answerPolicy:"src/lib/study/core.ts#normaliseStudyAnswer"},prerequisiteChunks:[],units,steps:[...villageActivities(p,"practice").map(a=>step(a,"practice")),real,...extras,celebrate,...villageActivities(p,"transfer").map(a=>step(a,"transfer")),...villageActivities(p,"retention").map(a=>step(a,"retention"))],media:units.map(u=>({chunkId:u.id,sense:u.senses[0],audio:{status:"pending",phrase:u.form,role:"man-1",reference:"src/lib/audio-key.ts#courseAudioKey"},video:{status:"missing",reference:"",rights:"pending",accent:"pending",context:"pending",playback:"pending",fallback:"scene:"+id}})),confusions:[],voices:[{role:"man-1",locale:v,status:"pending",reference:"assets/voices/voice-cast.json"}],evidence:Object.fromEntries(lessonEvidenceKeys.map(k=>[k,{status:"pending",reference:"",note:"Independent Village verification pending."}])) as ManifestVariant["evidence"]};
}
export function villageManifest(id:string):LessonManifest{
 const vs=targets(id),p=phase(id,vs[0]);
 return {schema:lessonManifestSchema,manifestVersion:1,lessonId:id,revision:"village-authoring-v1",state:"draft",level:"A1",objective:t(p.objective.pt,p.objective.en),interfaceLocales:["pt-BR","en-GB"],targetLocales:[...vs],prerequisiteLessons:unique(vs.flatMap(v=>{const ps=villageStudyPhases(v);return ps.slice(0,ps.findIndex(x=>x.id===id)).map(x=>x.id);})),adaptation:t("Reforço opcional após ensino confirmado.","Optional reinforcement after confirmed teaching."),dailyReview:t("Revisão após 24 horas.","Review after 24 hours."),assessment:{engine:"villageActivities; official multimodal unification pending",status:"preview",officialChallenges:1,separateIntentAndPronunciation:true,inconclusiveIsMastery:false,retentionHours:24},lexo:{status:"draft",guidance:t("Pratique em contexto.","Practise in context."),achievement:t("Conquista exige evidência independente.","Achievement requires independent evidence."),selectiveVoice:true},sources:["src/lib/village-study.ts","src/lib/expanded-exercises.ts","src/lib/worlds/village/content.ts"],variants:vs.map(v=>variant(id,v))};
}
export function villageAuthoringContext(id:string):AuthoringContext{
 const vs=targets(id);
 return {templates:[...exerciseTemplates,...expandedTemplateRefs],reviews:effectiveExerciseReviews(),expectedTargets:vs,expectedInterfaces:["pt-BR","en-GB"],expectedPrerequisiteChunks:Object.fromEntries(vs.map(v=>[v,[]])),expectedUnits:Object.fromEntries(vs.map(v=>[v,phase(id,v).chunks.map(c=>c.id)])),expectedRuntimeSteps:Object.fromEntries(vs.map(v=>[v,modes.flatMap(m=>villageActivities(phase(id,v),m).map(a=>a.id))]))};
}
