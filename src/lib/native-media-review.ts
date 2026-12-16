import {greetingMediaQueue} from "./native-media-research.ts";
import {referenceReviewClipForSense} from "./native-review-clips.ts";
import type {LicensedNativeClip,NativeExampleKey} from "./native-examples.ts";
import {nativeClipFor} from "./native-examples.ts";
import {stagedNativeClips} from "./native-media-staged.ts";
import type {StagedNativeClip} from "./native-media-staged.ts";
export {stagedNativeClips};
export type {StagedNativeClip};
export const nativeReviewRevision="v1";
export const reviewFlags=["native_speech","rights","accent","context","playback"] as const;
export type ReviewFlag=typeof reviewFlags[number];
export type NativeReview={review_key:string;status:"pending"|"approved"|"revise"|"rejected";native_speech:boolean;rights:boolean;accent:boolean;context:boolean;playback:boolean;note:string;updated_at?:string};
export function nativeReviewRows(){
 return greetingMediaQueue().flatMap(q=>{
  const senses=q.chunk==="greet-night"?(q.variant.startsWith("es")?["night-arrival","night-farewell"]:["night-farewell"]):["default"];
  return senses.map(sense=>{const candidate=referenceReviewClipForSense(q,sense);return {...q,sense,clip:candidate,reviewKey:candidate?[candidate.id,nativeReviewRevision,q.variant,q.chunk,sense].join(":"):null};});
 });
}
export function blankNativeReview(key:string):NativeReview{return {review_key:key,status:"pending",native_speech:false,rights:false,accent:false,context:false,playback:false,note:""};}
export function validNativeReview(x:unknown):x is NativeReview{
 if(!x||typeof x!=="object")return false;
 const r=x as NativeReview;
 return typeof r.review_key==="string"&&nativeReviewRows().some(q=>q.reviewKey===r.review_key)&&["pending","approved","revise","rejected"].includes(r.status)&&reviewFlags.every(k=>typeof r[k]==="boolean")&&typeof r.note==="string"&&r.note.length<=500&&(r.status!=="approved"||reviewFlags.every(k=>r[k])&&!!r.note.trim());
}
export function eligibleStagedClips(example:NativeExampleKey,keys:readonly string[],staged:readonly StagedNativeClip[]=stagedNativeClips){
 const allowed=new Set(keys),rows=nativeReviewRows();
 return staged.filter(c=>allowed.has(c.reviewKey)&&rows.some(r=>r.reviewKey===c.reviewKey&&r.phase===c.phase&&r.chunk===c.chunk&&r.variant===c.variant&&r.phrase===c.phrase&&r.sense===c.sense&&r.clip?.source===c.source)&&!!nativeClipFor(example,[c]));
}
