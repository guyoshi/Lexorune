import {applyMediaSpeed,mediaSpeed} from "./media-speed.ts";
import type {MediaSpeed} from "./media-speed.ts";
import {beginSpeechDucking,coursePlaybackContext} from "./sfx.ts";
import {supabase} from "./supabase";
import {courseAudioBucket,courseAudioKey} from "./audio-key";
import {createSpeechPlayer} from "./speech";
import type {AudioState} from "./speech";
import {channelWaveform,waveformFromBlob} from "./audio-waveform";
// Approved assets first, device speech only as a fallback. No generation from learner clicks.
// The shared Web Audio context is unlocked only by a real gesture; a slow download must
// not lose the activation needed by a newly created HTMLAudioElement.
async function downloadWithRetry(fetchOnce:()=>Promise<{data:Blob|null;error:unknown}>,keepGoing:()=>boolean,attempts=3,delayMs=400){
 for(let i=0;i<attempts;i++){
  try{const r=await fetchOnce();if(!r.error&&r.data)return r.data;}catch{}
  if(!keepGoing()||i===attempts-1)break;
  await new Promise(resolve=>setTimeout(resolve,delayMs*(i+1)));
  if(!keepGoing())break;
 }
 return null;
}
export type PlaybackHooks={onProgress?:(fraction:number|null)=>void;onWaveform?:(peaks:number[])=>void};
export function createCourseAudioPlayer({playbackTimeoutMs=30000,speechTimeoutMs=12000,voiceIndex=0}:{playbackTimeoutMs?:number;speechTimeoutMs?:number;voiceIndex?:number}={}){
 const speech=createSpeechPlayer(speechTimeoutMs,false,undefined,voiceIndex);let token=0,player:HTMLAudioElement|null=null,source:AudioBufferSourceNode|null=null,url:string|null=null,timer:ReturnType<typeof setTimeout>|null=null,release:(()=>void)|null=null;
 let progressTimer:ReturnType<typeof setInterval>|null=null,progressSink:((fraction:number|null)=>void)|null=null;
 function unduck(){release?.();release=null;}
 function clear(reportProgress=true){
  if(timer!==null){clearTimeout(timer);timer=null;}
  if(reportProgress){if(progressTimer!==null){clearInterval(progressTimer);progressTimer=null;}const sink=progressSink;progressSink=null;sink?.(null);}
  if(source){source.onended=null;try{source.stop();}catch{}source.disconnect();source=null;}
  if(player){player.onended=null;player.onerror=null;player.pause();player.removeAttribute("src");player=null;}
  if(url){URL.revokeObjectURL(url);url=null;}
 }
 function stop(){token++;clear();speech.stop();unduck();}
 function play(text:string,locale:string,notify:(state:AudioState)=>void,rate:MediaSpeed=1,voiceRole?:string,hooks?:PlaybackHooks){
  rate=mediaSpeed(rate);
  stop();release=beginSpeechDucking();const current=token;let fallbackStarted=false;
  const sink=hooks?.onProgress??null,waves=hooks?.onWaveform??null;progressSink=sink;
  const endProgress=()=>{if(progressTimer!==null){clearInterval(progressTimer);progressTimer=null;}if(sink&&progressSink===sink){progressSink=null;sink(null);}};
  const active=()=>current===token&&!fallbackStarted&&!document.hidden;
  // Device speech has no position events; the bar follows an estimated duration, never a capture.
  const fallback=()=>{if(current!==token||fallbackStarted)return;fallbackStarted=true;clear(false);if(document.hidden){unduck();endProgress();notify("fallback");return;}
   if(sink){const estimate=Math.max(1.2,text.length*.06/rate),started=performance.now();sink(0);progressTimer=setInterval(()=>{if(current===token)sink(Math.min(1,(performance.now()-started)/1000/estimate));},90);}
   speech.play(text,locale,state=>{if(current===token){if(state!=="playing"){unduck();endProgress();}notify(state);}},rate);};
  const finish=()=>{if(active()){clear(false);unduck();endProgress();notify("played");}};
  if(!supabase||typeof Audio==="undefined"){fallback();return;}
  const client=supabase;notify("playing");timer=setTimeout(fallback,15000);
  void(async()=>{try{
   const key=await courseAudioKey(locale,text,voiceRole);let clip=await downloadWithRetry(()=>client.storage.from(courseAudioBucket).download(key),active,voiceRole?1:3);if(!clip&&voiceRole&&active()){const legacyKey=await courseAudioKey(locale,text);clip=await downloadWithRetry(()=>client.storage.from(courseAudioBucket).download(legacyKey),active,1);}
   if(!active())return;if(!clip){fallback();return;}
   const context=coursePlaybackContext();
   if(context&&rate===1){try{
    const decoded=await context.decodeAudioData(await clip.arrayBuffer());
    if(!active())return;
    if(context.state==="running"){
     if(waves){const peaks=channelWaveform(decoded.getChannelData(0));if(peaks.length)waves(peaks);}
     clear(false);source=context.createBufferSource();source.buffer=decoded;source.connect(context.destination);source.onended=finish;timer=setTimeout(fallback,playbackTimeoutMs/rate);source.start();
     if(sink){const started=context.currentTime,duration=Math.max(.05,decoded.duration);sink(0);progressTimer=setInterval(()=>{if(current===token)sink(Math.min(1,Math.max(0,(context.currentTime-started)/duration)));},90);}
     return;}
    if(waves){const peaks=channelWaveform(decoded.getChannelData(0));if(peaks.length)waves(peaks);}
   }catch{if(!active())return;clear(false);}}
   if(!active())return;clear(false);url=URL.createObjectURL(clip);player=new Audio(url);applyMediaSpeed(player,rate);player.onended=finish;player.onerror=fallback;timer=setTimeout(fallback,playbackTimeoutMs/rate);
   if(waves)void waveformFromBlob(clip).then(peaks=>{if(peaks.length&&current===token)waves(peaks);}).catch(()=>{});
   await player.play();
   if(sink&&current===token){sink(0);progressTimer=setInterval(()=>{const el=player,d=el?.duration;if(!el||typeof d!=="number"||!Number.isFinite(d)||d<=0)return;sink(Math.min(1,Math.max(0,el.currentTime/d)));},90);}
  }catch{fallback();}})();
 }
 return {play,stop};
}
