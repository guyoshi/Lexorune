// Exact candidate media requested by the Village Studio, not a generation trigger.
// Preserve Island and legacy audio keys; ES-MX remains frozen.
import {courseAudioKey,canonicalAudioText} from "../../audio-key.ts";
import {villageStudyPhases} from "../../village-study.ts";
import {villageExpressions} from "../../village-discoveries.ts";
import {villageReferenceActivities} from "./reference-activities.ts";
import {villageGuardianReference} from "./guardian.ts";
import {target} from "../../early-island.ts";
import {expandedTasks} from "../../expanded-exercises.ts";
import {dialogueChunk,dialogueTurns,taughtDialogueIds} from "../island/reference-dialogues.ts";
import {overheardForLesson} from "../island/overheard-dialogues.ts";
import {lessonDialogueRole,overheardDialogueRole} from "../../dialogue-casting.ts";
import type {DialogueRole} from "../../dialogue-casting.ts";
import type {TargetLocale} from "../../study/core.ts";
type Row={locale:TargetLocale;text:string;key:string;lessons:string[];uses:string[];voiceRole?:DialogueRole};
export async function villageAudioInventory(){
 const audio=new Map<string,Row>();
 async function add(locale:TargetLocale,text:string,lesson:string,use:string,voiceRole?:DialogueRole){
  text=canonicalAudioText(text);const key=await courseAudioKey(locale,text,voiceRole),old=audio.get(key);
  if(old){if(!old.lessons.includes(lesson))old.lessons.push(lesson);if(!old.uses.includes(use))old.uses.push(use);}
  else audio.set(key,{locale,text,key,lessons:[lesson],uses:[use],...(voiceRole?{voiceRole}:{})});
 }
 for(const v of ["en-GB","en-US","es-ES"] as const){
  for(const phase of villageStudyPhases(v)){
   const id=phase.id;
   for(const chunk of phase.chunks)await add(v,target(chunk,v),id,"model");
   for(const mode of ["practice","transfer","retention"] as const)for(const a of villageReferenceActivities(phase,v,mode))if(a.kind==="discover"||a.kind==="repeat"||a.kind==="listen")await add(v,target(a.chunk,v),id,mode);
   for(const d of overheardForLesson(id,v))for(const line of d.lines)await add(v,line.text,id,"overheard-dialogue",overheardDialogueRole(d.id,line.speaker));
   for(const turn of dialogueTurns(id))for(const k of turn.audio)await add(v,target(dialogueChunk(k,v),v),id,"dialogue",lessonDialogueRole(id));
   for(const candidate of expandedTasks(id,v,taughtDialogueIds(id,v)))if(candidate.mode!=="blocked")for(const phrase of candidate.audio??[])await add(v,phrase,id,"expanded");
  }
  for(const id of ["village.extra.01","village.extra.02"])for(const entry of villageExpressions(id,v))await add(v,entry.text,id,"discovery");
  for(let form=0;form<4;form++)for(const task of villageGuardianReference(form,v)){
   if(task.modality==="listening")for(const text of task.audioSequence?.map(x=>v.startsWith("es")?x.es:x.en)??[target(task.chunk,v)])await add(v,text,"village.boss","guardian-listening");
   if(task.interaction)await add(v,v.startsWith("es")?task.interaction.audio.es:task.interaction.audio.en,"village.boss","guardian-dialogue");
  }
 }
 return [...audio.values()].sort((a,b)=>a.key.localeCompare(b.key));
}
