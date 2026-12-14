import type {TargetLocale} from "../../study/core.ts";
import {greetingSegments} from "./greet-next.ts";
import {contextualGreetingActivities} from "./greeting-context.ts";
import {islandReferenceLessons,referenceActivities,referenceChunks,referenceLessonUnits} from "./reference-lessons.ts";
import {dialogueChunk,islandDialogues} from "./reference-dialogues.ts";
export function referenceInventory(locale:TargetLocale){
 const greeting=greetingSegments(locale).flat(),chunks=new Set(greeting.map(u=>u.chunk.id)),sources=new Set(greeting.map(u=>u.sourceId));
 const listening=new Set<string>(),writing=new Set<string>(),speaking=new Set<string>();
 const collect=(bank:ReturnType<typeof referenceActivities>,assessed:boolean)=>{for(const a of bank){if(a.kind==="listen")listening.add(a.chunk.id);if(a.kind==="recall")writing.add(a.chunk.id);if(assessed&&a.kind==="repeat")speaking.add(a.chunk.id);}};
 for(const mode of ["practice","transfer","retention"] as const)collect(contextualGreetingActivities(locale,mode),mode!=="practice");
 for(const lesson of islandReferenceLessons){
  for(const u of referenceLessonUnits(lesson.id,locale))for(const id of u.sourceIds)sources.add(id);
  for(const c of referenceChunks(lesson.id,locale))chunks.add(c.id);
  for(const mode of ["practice","transfer","retention"] as const)collect(referenceActivities(lesson.id,locale,mode),mode!=="practice");
 }
 for(const turns of Object.values(islandDialogues))for(const t of turns){for(const id of t.audio)listening.add(dialogueChunk(id,locale).id);if(t.kind==="speak")for(const id of t.answers)speaking.add(dialogueChunk(id,locale).id);}
 return {lessons:1+islandReferenceLessons.length,chunks:[...chunks],sources:[...sources],listening:[...listening],writing:[...writing],speaking:[...speaking]};
}
