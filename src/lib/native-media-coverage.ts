import {extraStages} from "./expression-extras.ts";
import {earlyPhases} from "./early-island.ts";
import {nativeVariants,researchQueries,nativeClipFor} from "./native-examples.ts";
import {referenceReviewClip} from "./native-review-clips.ts";
import {greetingVisualFor} from "./greeting-visuals.ts";
import {sceneForPhase} from "./application-scenes.ts";
import {sourceLeads} from "./native-media-research.ts";
export function nativeMediaCoverage(world="island"){
 return nativeVariants.flatMap(variant=>[...earlyPhases,...extraStages].filter(p=>p.id.startsWith(world+".")).flatMap(p=>researchQueries(variant,p.id,"candidate").map(row=>{
  const approved=nativeClipFor(row),preview=referenceReviewClip(row),visual=greetingVisualFor(row.phase,row.chunk);
  return {...row,status:approved?"approved-video":preview?"preview-video":"missing-video",approved:!!approved,previewId:preview?.id??null,accentStatus:approved?"validated":preview?preview.region==="Honduras"?"different-region":"unverified":"missing",previewRegion:preview?.region??null,previewSource:preview?.source??null,previewStart:preview?.start??null,previewEnd:preview?.end??null,rightsStatus:approved?"approved":preview?"pending-review":"not-assessed",fallback:visual?.photo?"photo":visual||sceneForPhase(row.phase)||extraStages.some(x=>x.id===row.phase)?"illustration":"not-authored",fallbackId:visual?.photo||visual?.fallback||sceneForPhase(row.phase)||(extraStages.some(x=>x.id===row.phase)?row.phase:null),sourceLeads:sourceLeads(row).map(s=>({id:s.id,url:s.url,rightsUrl:s.rightsUrl}))};
 })));
}
export function nativeCoverageReport(world="island"){const rows=nativeMediaCoverage(world);return {schema:"lexorune-native-coverage-v1",world,scope:"authored core and optional lexical discoveries; not future inventory or assessment-only material",total:rows.length,approved:rows.filter(r=>r.approved).length,preview:rows.filter(r=>r.status==="preview-video").length,missing:rows.filter(r=>!r.approved).length,accentPending:rows.filter(r=>r.accentStatus==="unverified"||r.accentStatus==="different-region").length,rows};}
