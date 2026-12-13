import {exerciseVariants} from "../../exercise-library.ts";
import {greetingSegments} from "./greet-next.ts";
import {islandReferenceLessons,referenceChunks,referenceActivities} from "./reference-lessons.ts";
import {contextualGreetingActivities} from "./greeting-context.ts";
import {dialogueChunk,dialogueTurns,dialogueTurn,dialogueAliases} from "./reference-dialogues.ts";
import {target} from "../../early-island.ts";
import {courseAudioKey} from "../../audio-key.ts";
import {researchQueries,nativeClipFor} from "../../native-examples.ts";
import {referenceReviewClip} from "../../native-review-clips.ts";
import {sourceLeads} from "../../native-media-research.ts";
import type {TargetLocale} from "../../study/core.ts";
type AudioRow={locale:TargetLocale;text:string;key:string;lessons:string[];uses:string[]};
export async function islandAudioInventory(){
 const audio=new Map<string,AudioRow>();
 async function add(locale:TargetLocale,text:string,lesson:string,use:string){
  const key=await courseAudioKey(locale,text),old=audio.get(key);if(old){if(!old.lessons.includes(lesson))old.lessons.push(lesson);if(!old.uses.includes(use))old.uses.push(use);}else audio.set(key,{locale,text,key,lessons:[lesson],uses:[use]});
 }
 for(const v of exerciseVariants)for(const id of ["island.greet",...islandReferenceLessons.map(l=>l.id)]){
  const chunks=id==="island.greet"?greetingSegments(v).flat().map(x=>x.chunk):referenceChunks(id,v);
  for(const c of chunks)await add(v,target(c,v),id,"model");
  for(const mode of ["practice","transfer","retention"] as const)for(const a of id==="island.greet"?contextualGreetingActivities(v,mode):referenceActivities(id,v,mode))if(a.kind==="listen"||a.kind==="discover"||a.kind==="repeat")await add(v,target(a.chunk,v),id,mode);
  const turns=dialogueTurns(id);
  for(const t of turns)for(const k of t.audio)await add(v,target(dialogueChunk(k,v),v),id,"dialogue");
  if(turns[0]?.kind==="speak")for(const k of turns[0].answers)for(const alias of dialogueAliases(k,v)){
   const turn=dialogueTurn(id,1,v,alias);if(turn)for(const a of turn.audio)await add(v,target(dialogueChunk(a,v),v),id,"dialogue-branch");
  }
 }
 return [...audio.values()].sort((a,b)=>a.key.localeCompare(b.key));
}
export function islandNativeQueue(){
 const phases=["island.greet",...new Set(islandReferenceLessons.map(x=>x.phase))];
 return exerciseVariants.flatMap(v=>phases.flatMap(phase=>researchQueries(v,phase,"candidate").map(row=>{const candidate=referenceReviewClip(row),approved=nativeClipFor(row);return {...row,status:approved?"approved":candidate?"candidate":"missing",candidateId:candidate?.id??null,leads:sourceLeads(row)};})));
}
