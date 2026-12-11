import {approvedNativeClips} from "./native-examples.ts";
import {referenceReviewClips,referenceReviewPhrases,referenceReviewAlternates} from "./native-review-clips.ts";
export type VideoHealthItem={id:string;title:string;phase:string;variant:string;scope:"lesson"|"preview";src:string;source:string;start:number;end:number;captions?:string;alternates?:readonly string[]};
export const videoHealthItems:readonly VideoHealthItem[]=[
 ...approvedNativeClips.map(c=>({id:c.id,title:c.phrase,phase:c.phase,variant:c.variant,scope:"lesson" as const,src:c.src,source:c.source,start:0,end:c.durationSeconds,captions:c.captions})),
 ...referenceReviewClips.map(c=>({id:c.id,title:referenceReviewPhrases[c.id]??c.transcript,phase:"island.greet",variant:c.region,scope:"preview" as const,src:c.src,source:c.source,start:c.start,end:c.end,alternates:referenceReviewAlternates[c.id]}))
];
export type VideoHealthStatus="available"|"unavailable"|"timeout"|"invalid";
export function validVideoHealthItem(c:VideoHealthItem){
 if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start||c.end-c.start>12)return false;
 if(c.scope==="lesson")return /^\/media\/native\/[a-zA-Z0-9_-]+\.mp4$/.test(c.src)&&!!c.captions&&/^\/media\/native\/[a-zA-Z0-9_-]+\.vtt$/.test(c.captions);
 if(c.scope!=="preview")return false;
 if(c.id==="review-educamadrid-adios"&&c.source==="https://mediateca.educa.madrid.org/video/fao8ovlwo5j6ep8e")return c.src==="https://mediateca.educa.madrid.org/streaming.php?id=fao8ovlwo5j6ep8e"||c.src==="https://mediateca.educa.madrid.org/streaming.php?id=fao8ovlwo5j6ep8e&r=org";
 try{const u=new URL(c.src);return u.protocol==="https:"&&u.hostname==="upload.wikimedia.org"&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname.startsWith("/wikipedia/commons/")&&u.pathname.endsWith(".webm");}catch{return false;}
}
// A bounded device check of video metadata and a decoded frame at the excerpt start.
// Never plays sound; cancels media requests on completion or unmount.
export function checkVideo(c:VideoHealthItem,signal:AbortSignal,timeout=10000):Promise<VideoHealthStatus>{
 if(!validVideoHealthItem(c))return Promise.resolve("invalid");
 if(signal.aborted)return Promise.resolve("unavailable");
 return new Promise(resolve=>{
  const v=document.createElement("video");let done=false,seeking=false;
  v.preload="auto";v.muted=true;v.playsInline=true;
  const finish=(status:VideoHealthStatus)=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener("abort",abort);v.onloadedmetadata=v.onloadeddata=v.onseeked=v.onerror=null;v.pause();v.removeAttribute("src");v.load();resolve(status);};
  const abort=()=>finish("unavailable"),timer=setTimeout(()=>finish("timeout"),timeout);
  const frame=()=>{if(!seeking&&!v.seeking&&v.readyState>=2&&v.videoWidth>0&&Math.abs(v.currentTime-c.start)<.25)finish("available");};
  signal.addEventListener("abort",abort,{once:true});
  v.onloadedmetadata=()=>{if(!Number.isFinite(v.duration)||v.duration+.05<c.end){finish("invalid");return;}if(c.start>0){seeking=true;try{v.currentTime=c.start;}catch{finish("unavailable");}}else frame();};
  v.onseeked=()=>{seeking=false;frame();};v.onloadeddata=frame;v.onerror=()=>finish("unavailable");
  v.src=c.src+(c.scope==="preview"?"#t="+c.start+","+c.end:"");v.load();
 });
}
