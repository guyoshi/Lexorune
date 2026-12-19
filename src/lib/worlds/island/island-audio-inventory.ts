import {lessonDialogueRole,overheardDialogueRole} from "../../dialogue-casting.ts";
import type {DialogueRole} from "../../dialogue-casting.ts";
import {overheardForLesson} from "./overheard-dialogues.ts";
import {contextualTaskData} from "./contextual-listening.ts";
import {exerciseVariants} from "../../exercise-library.ts";
import {greetingSegments} from "./greet-next.ts";
import {islandReferenceLessons,referenceChunks,referenceActivities} from "./reference-lessons.ts";
import {contextualGreetingActivities} from "./greeting-activities.ts";
import {dialogueChunk,dialogueTurns,dialogueTurn,dialogueAliases} from "./reference-dialogues.ts";
import {target} from "../../early-island.ts";
import {courseAudioKey} from "../../audio-key.ts";
import type {TargetLocale} from "../../study/core.ts";
type AudioRow={locale:TargetLocale;text:string;key:string;lessons:string[];uses:string[];dialogueSpeaker?:0|1;voiceRole?:DialogueRole};
export async function islandAudioInventory(){
 const audio=new Map<string,AudioRow>();
 async function add(locale:TargetLocale,text:string,lesson:string,use:string,speaker?:0|1,voiceRole?:DialogueRole){
  const key=await courseAudioKey(locale,text,voiceRole),old=audio.get(key);if(old){if(!old.lessons.includes(lesson))old.lessons.push(lesson);if(!old.uses.includes(use))old.uses.push(use);// Legacy uncast key may be spoken by both people in different scenes. Keep first legacy assignment; role-specific keys below distinguish voices.
 if(speaker!==undefined&&old.dialogueSpeaker===undefined)old.dialogueSpeaker=speaker;}else audio.set(key,{locale,text,key,lessons:[lesson],uses:[use],...(speaker!==undefined?{dialogueSpeaker:speaker}:{}),...(voiceRole?{voiceRole}:{})});
 }
 for(const v of exerciseVariants)for(const id of ["island.greet",...islandReferenceLessons.map(l=>l.id)]){
  const chunks=id==="island.greet"?greetingSegments(v).flat().map(x=>x.chunk):referenceChunks(id,v);
  for(const c of chunks)await add(v,target(c,v),id,"model");
  for(const mode of ["practice","transfer","retention"] as const)for(const a of id==="island.greet"?contextualGreetingActivities(v,mode):referenceActivities(id,v,mode))if(a.kind==="listen"||a.kind==="discover"||a.kind==="repeat")await add(v,target(a.chunk,v),id,mode);
  const context=contextualTaskData(id,v);if(context)await add(v,context.sentence,id,"contextual-listening");
  for(const d of overheardForLesson(id,v))for(const line of d.lines){await add(v,line.text,id,"overheard-dialogue",line.speaker);await add(v,line.text,id,"overheard-dialogue",undefined,overheardDialogueRole(d.id,line.speaker));}
  const turns=dialogueTurns(id);
  for(const t of turns)for(const k of t.audio){const text=target(dialogueChunk(k,v),v);await add(v,text,id,"dialogue");await add(v,text,id,"dialogue",undefined,lessonDialogueRole(id));}
  if(turns[0]?.kind==="speak")for(const k of turns[0].answers)for(const alias of dialogueAliases(k,v)){
   const turn=dialogueTurn(id,1,v,alias);if(turn)for(const a of turn.audio){const text=target(dialogueChunk(a,v),v);await add(v,text,id,"dialogue-branch");await add(v,text,id,"dialogue-branch",undefined,lessonDialogueRole(id));}
  }
 }
 return [...audio.values()].sort((a,b)=>a.key.localeCompare(b.key));
}
