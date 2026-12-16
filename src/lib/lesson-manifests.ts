import {villageManifestIds,villageManifest,villageAuthoringContext} from "./worlds/village/authoring.ts";
import {forestManifestIds,forestManifest,forestAuthoringContext} from "./worlds/forest/authoring.ts";
import {islandReferenceLessons} from "./worlds/island/reference-lessons.ts";
import {referenceManifest,referenceAuthoringContext} from "./worlds/island/reference-authoring.ts";
import {effectiveExerciseReviews} from "./exercise-library.ts";
import {greetingManifest,greetingAuthoringContext} from "./worlds/island/greeting-authoring.ts";
import {validateLessonManifest} from "./lesson-authoring.ts";
import type {AuthoringContext,LessonManifest} from "./lesson-authoring.ts";
export type ManifestRegistration={id:string;build:()=>LessonManifest;context:()=>AuthoringContext};
export const lessonManifestRegistry:readonly ManifestRegistration[]=[{id:"island.greet",build:greetingManifest,context:greetingAuthoringContext},...islandReferenceLessons.map(l=>({id:l.id,build:()=>referenceManifest(l.id),context:()=>referenceAuthoringContext(l.id)})),...villageManifestIds.map(id=>({id,build:()=>villageManifest(id),context:()=>villageAuthoringContext(id)})),...forestManifestIds.map(id=>({id,build:()=>forestManifest(id),context:()=>forestAuthoringContext(id)}))];
export function reportRegisteredLesson(id:string,reviews?:AuthoringContext["reviews"]){
 const entry=lessonManifestRegistry.find(x=>x.id===id);if(!entry)throw Error("unknown lesson manifest");
 const manifest=entry.build(),report=validateLessonManifest(manifest,{...entry.context(),reviews:effectiveExerciseReviews(reviews)});
 return {manifest,report};
}
