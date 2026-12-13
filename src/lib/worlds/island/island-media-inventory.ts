export {islandAudioInventory} from "./island-audio-inventory.ts";
import {exerciseVariants} from "../../exercise-library.ts";
import {islandReferenceLessons} from "./reference-lessons.ts";
import {researchQueries,nativeClipFor} from "../../native-examples.ts";
import {referenceReviewClip} from "../../native-review-clips.ts";
import {sourceLeads} from "../../native-media-research.ts";
export function islandNativeQueue(){
 const phases=["island.greet",...new Set(islandReferenceLessons.map(x=>x.phase))];
 return exerciseVariants.flatMap(v=>phases.flatMap(phase=>researchQueries(v,phase,"candidate").map(row=>{const candidate=referenceReviewClip(row),approved=nativeClipFor(row);return {...row,status:approved?"approved":candidate?"candidate":"missing",candidateId:candidate?.id??null,leads:sourceLeads(row)};})));
}
