// Shared reference-activity factory (Phase 4 world-skeleton unification).
// A world declares only its data/configuration — revision, scenes, chunk
// classification, assessment bank/prompt and authored confusion notes — and
// the sequencing, distractor and prompt logic lives here once. Activity IDs,
// kinds, options and prompts are exactly what the per-world copies produced.
import type {Bilingual,CoreChunk,EarlyActivity,EarlyPhase,StudyMode,SupportLocale,TargetLocale} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {target} from "../../early-island.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
export type ReferenceActivitiesConfig={
 revision:string;
 scenes:Record<string,string>;
 defaultScene?:string;
 // Chunk families that need recognition grouping (e.g. Village letters and
 // numbers); worlds without them omit both predicates.
 isLetter?:(c:CoreChunk)=>boolean;
 isNumber?:(c:CoreChunk)=>boolean;
 // Legacy assessment bank for transfer/retention, in bank order.
 assessmentChunks:(phase:EarlyPhase,mode:StudyMode)=>CoreChunk[];
 assessmentPrompt:(id:string,chunkId:string,v:TargetLocale,mode:StudyMode,ui:SupportLocale)=>string;
 // Extra letter-recognition items appended to the assessment candidate
 // (not the old gate), by index into the phase's letter chunks.
 assessmentLetters?:{phaseId:string;transfer:readonly number[];retention:readonly number[]};
 // Contrast notes written for the actual functions, not a generic rubric.
 confusionNotes:(es:boolean)=>Record<string,Bilingual>;
 confusionKindFeedback?:{letter?:Bilingual;number?:Bilingual};
};
export function makeReferenceActivities(config:ReferenceActivitiesConfig){
 const isLetter=config.isLetter??(()=>false),isNumber=config.isNumber??(()=>false);
 function scene(id:string){
  return config.scenes[id]??config.defaultScene??"information";
 }
 function optionsFor(c:CoreChunk,pool:readonly CoreChunk[],v:TargetLocale,i:number){
  const form=normaliseStudyAnswer(target(c,v)),meaning=normaliseStudyAnswer(c.meaning.pt);
  const candidates=pool.filter(x=>x.id!==c.id&&normaliseStudyAnswer(target(x,v))!==form&&normaliseStudyAnswer(x.meaning.pt)!==meaning);
  const offset=i%Math.max(1,candidates.length),selected=candidates.slice(offset).concat(candidates.slice(0,offset)).slice(0,2);
  selected.splice(i%(selected.length+1),0,c);return selected;
 }
 function activities(phase:EarlyPhase,v:TargetLocale,mode:StudyMode):EarlyActivity[]{
  const pool=phase.chunks,make=(chunk:CoreChunk,kind:EarlyActivity["kind"],i:number,distractors:readonly CoreChunk[]=pool):EarlyActivity=>({id:phase.id+".preview2."+mode+"."+kind+"."+chunk.id,kind,chunk,options:kind==="listen"||kind==="choose"?optionsFor(chunk,distractors,v,i):[]});
  if(mode==="practice"){
   // Introduce each group before testing; numbers/letters need recognition
   // more than redundant translation. Every item has discovery and active
   // retrieval.
   const groups:CoreChunk[][]=[];
   for(const kind of [pool.filter(isLetter),pool.filter(isNumber),pool.filter(c=>!isLetter(c)&&!isNumber(c))])for(let i=0;i<kind.length;i+=5)groups.push(kind.slice(i,i+5));
   const result:EarlyActivity[]=[],known:CoreChunk[]=[];
   for(const group of groups){
    group.forEach((c,i)=>result.push(make(c,"discover",i)));
    known.push(...group);
    group.forEach((c,i)=>{
     const similar=known.filter(x=>isLetter(x)===isLetter(c)&&isNumber(x)===isNumber(c));
     if(!isLetter(c)&&!isNumber(c)||i===0)result.push(make(c,"repeat",i));
     if(similar.length>=2)result.push(make(c,"listen",i,similar));
     if(!isLetter(c)&&(!isNumber(c)||i===group.length-1))result.push(make(c,"recall",i));
    });
   }
   return result;
  }
  const list=config.assessmentChunks(phase,mode);
  const extra=config.assessmentLetters;
  if(extra&&phase.id===extra.phaseId){
   const letters=pool.filter(isLetter);
   for(const i of mode==="transfer"?extra.transfer:extra.retention){const c=letters[i];if(c)list.push(c);}
  }
  const kinds=["listen","repeat","recall","choose"] as const;
  return list.map((c,i)=>{
   const kind=isLetter(c)?"listen":kinds[(i+(mode==="retention"?1:0))%kinds.length];
   const similar=pool.filter(x=>isLetter(x)===isLetter(c)&&isNumber(x)===isNumber(c));
   return make(c,kind,i,similar.length>=2?similar:pool);
  });
 }
 function prompt(id:string,a:EarlyActivity,v:TargetLocale,mode:StudyMode):Bilingual{
  if(a.kind==="listen")return b("Ouça e escolha o significado.","Listen and choose the meaning.");
  if(a.kind==="discover")return b("Conheça a expressão.","Discover the phrase.");
  if(a.kind==="repeat"&&mode==="practice")return b("Ouça e repita em voz alta.","Listen and repeat aloud.");
  return b(config.assessmentPrompt(id,a.chunk.id,v,mode,"pt-BR"),config.assessmentPrompt(id,a.chunk.id,v,mode,"en-GB"));
 }
 function confusion(c:CoreChunk,v:TargetLocale){
  const notes=config.confusionNotes(v.startsWith("es")),kind=config.confusionKindFeedback;
  const feedback=(isLetter(c)?kind?.letter:isNumber(c)?kind?.number:undefined)??notes[c.id]??b("Observe quem fala e a intenção: "+c.context.pt,"Notice the speaker and intention: "+c.context.en);
  return {trigger:c.meaning,feedback,retry:b("Compare com o modelo e tente em outro contexto.","Compare with the model and try in another context.")};
 }
 return {revision:config.revision,scene,activities,prompt,confusion};
}
export type ReferenceActivities=ReturnType<typeof makeReferenceActivities>;
