// Shared audio-inventory factory (Phase 4 world-skeleton unification).
// Exact candidate media requested by a world's Studio, not a generation
// trigger. Preserve Island and legacy audio keys; ES-MX remains frozen.
// A world declares its study phases, reference activities and any extra
// per-locale sources (discoveries, Guardian) as configuration; collection,
// deduplication and ordering live here once, in the same order the per-world
// copies used, so inventories stay byte-equivalent.
import {courseAudioKey,canonicalAudioText} from "../../audio-key.ts";
import {target} from "../../early-island.ts";
import {expandedTasks} from "../../expanded-exercises.ts";
import {dialogueChunk,dialogueTurns,taughtDialogueIds} from "../island/reference-dialogues.ts";
import {overheardForLesson} from "../island/overheard-dialogues.ts";
import {lessonDialogueRole,overheardDialogueRole} from "../../dialogue-casting.ts";
import type {DialogueRole} from "../../dialogue-casting.ts";
import type {EarlyActivity,EarlyPhase,StudyMode,TargetLocale} from "../../study/core.ts";
export type AudioInventoryRow={locale:TargetLocale;text:string;key:string;lessons:string[];uses:string[];voiceRole?:DialogueRole};
export type AudioInventoryAdd=(locale:TargetLocale,text:string,lesson:string,use:string,voiceRole?:DialogueRole)=>Promise<void>;
export type AudioInventoryConfig={
 studyPhases:(v:TargetLocale)=>EarlyPhase[];
 referenceActivities:(phase:EarlyPhase,v:TargetLocale,mode:StudyMode)=>EarlyActivity[];
 // Extra sources collected after the world's phases, once per locale, in
 // declaration order (e.g. Village discoveries then Guardian tasks).
 extras?:(add:AudioInventoryAdd,v:TargetLocale)=>Promise<void>;
};
export function makeAudioInventory(config:AudioInventoryConfig){
 return async function audioInventory():Promise<AudioInventoryRow[]>{
  const audio=new Map<string,AudioInventoryRow>();
  const add:AudioInventoryAdd=async(locale,text,lesson,use,voiceRole)=>{
   text=canonicalAudioText(text);const key=await courseAudioKey(locale,text,voiceRole),old=audio.get(key);
   if(old){if(!old.lessons.includes(lesson))old.lessons.push(lesson);if(!old.uses.includes(use))old.uses.push(use);}
   else audio.set(key,{locale,text,key,lessons:[lesson],uses:[use],...(voiceRole?{voiceRole}:{})});
  };
  for(const v of ["en-GB","en-US","es-ES"] as const){
   for(const phase of config.studyPhases(v)){
    const id=phase.id;
    for(const chunk of phase.chunks)await add(v,target(chunk,v),id,"model");
    for(const mode of ["practice","transfer","retention"] as const)for(const a of config.referenceActivities(phase,v,mode))if(a.kind==="discover"||a.kind==="repeat"||a.kind==="listen")await add(v,target(a.chunk,v),id,mode);
    for(const d of overheardForLesson(id,v))for(const line of d.lines)await add(v,line.text,id,"overheard-dialogue",overheardDialogueRole(d.id,line.speaker));
    for(const turn of dialogueTurns(id))for(const k of turn.audio)await add(v,target(dialogueChunk(k,v),v),id,"dialogue",lessonDialogueRole(id));
    for(const candidate of expandedTasks(id,v,taughtDialogueIds(id,v)))if(candidate.mode!=="blocked")for(const phrase of candidate.audio??[])await add(v,phrase,id,"expanded");
   }
   await config.extras?.(add,v);
  }
  return [...audio.values()].sort((a,b)=>a.key.localeCompare(b.key));
 };
}
