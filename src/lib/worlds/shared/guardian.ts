// Shared Guardian task kit (Phase 4 world-skeleton unification). The
// four-modality candidate contract (make/speak/listen, reading passages and
// prior-world recall) lives here once; each world declares its id, label and
// study phases and authors its own tasks, prompts and passages as data.
// Candidate tasks only: no learner writes, no authority, no gate.
import type {TargetLocale,Bilingual,CoreChunk,EarlyPhase} from "../../study/core.ts";
import type {CheckTask} from "../island/reference-checkpoints.ts";
import {dialogueChunk} from "../island/reference-dialogues.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
export type GuardianPassage={en:string;es:string;answers:readonly string[];sp:readonly string[];qs:readonly Bilingual[]};
export type GuardianKitConfig={
 worldId:string;
 label:string;
 studyPhases:(v:TargetLocale)=>EarlyPhase[];
};
export function makeGuardianKit(config:GuardianKitConfig){
 return function guardianKit(form:number,locale:TargetLocale){
  const f=((form%4)+4)%4,phases=config.studyPhases(locale),all=phases.flatMap(p=>p.chunks);
  const c=(id:string)=>{const x=all.find(x=>x.id===id);if(!x)throw Error("Untaught "+config.label+" guardian unit: "+id);return x;};
  const phase=(id:string)=>phases.find(p=>p.chunks.some(x=>x.id===id))!.id;
  const make=(key:string,id:string,modality:CheckTask["modality"],prompt:Bilingual,scene:string):CheckTask=>({id:config.worldId+".guardian."+f+"."+key,phase:phase(id),modality,chunk:c(id),prompt,scene});
  const speak=(key:string,id:string,q:string,pt:string,en:string,scene:string)=>({...make(key,id,"speaking",b(pt,en),scene),interaction:{audio:{en:c(q).en,es:c(q).es},cue:b(pt,en)}});
  const listen=(key:string,ids:readonly string[],slot:number,scene:string):CheckTask=>{
   const id=ids[slot%ids.length],task=make(key,id,"listening",b("Ouça e escolha o significado.","Listen and choose the meaning."),scene);
   const pivot=(f+key.length)%ids.length;
   return {...task,options:[...ids.slice(pivot),...ids.slice(0,pivot)].map(c)};
  };
  // Recall of units taught in earlier worlds, asked again in every form.
  // Tasks are attributed to the given phase of this world.
  const prior=(priorPhase:string)=>{
   const priorMake=(key:string,id:string,modality:CheckTask["modality"],prompt:Bilingual,scene:string):CheckTask=>({id:config.worldId+".guardian."+f+"."+key,phase:priorPhase,modality,chunk:dialogueChunk(id,locale),prompt,scene});
   const priorSpeak=(key:string,id:string,q:string,pt:string,en:string)=>{const qc=dialogueChunk(q,locale);return {...priorMake(key,id,"speaking",b(pt,en),"meetup"),interaction:{audio:{en:qc.en,es:qc.es},cue:b(pt,en)}};};
   const priorListen=(key:string,ids:readonly string[],slot:number):CheckTask=>{const id=ids[slot%ids.length],task=priorMake(key,id,"listening",b("Ouça e escolha o significado.","Listen and choose the meaning."),"meetup");const pivot=(f+key.length)%ids.length;return {...task,options:[...ids.slice(pivot),...ids.slice(0,pivot)].map(x=>dialogueChunk(x,locale))};};
   return {make:priorMake,speak:priorSpeak,listen:priorListen};
  };
  const reading=(passage:GuardianPassage,readingPhase:string):CheckTask[]=>passage.answers.map((en,i):CheckTask=>{
   const es=passage.sp[i],id=config.worldId+".guardian."+f+".reading."+i,chunk:CoreChunk={id,en,es,meaning:b(es,en),context:passage.qs[i],aliasesEn:[en,"a "+en,"the "+en],aliasesEs:[es,"el "+es,"la "+es,"un "+es,"una "+es]};
   return {id,phase:readingPhase,modality:"reading",chunk,prompt:passage.qs[i],passage:{en:passage.en,es:passage.es},scene:"note"};
  });
  return {f,b,c,phase,make,speak,listen,prior,reading};
 };
}
