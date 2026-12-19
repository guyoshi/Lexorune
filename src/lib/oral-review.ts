import {recordingLimitMs} from "./recording-preference.ts";
import {beginSpeechDucking} from "./sfx.ts";
// Microphone capture for retrieval exercises: same ASR as pronunciation, never browser ASR.
export function oralAvailable(){return typeof MediaRecorder!=="undefined"&&typeof navigator!=="undefined"&&typeof navigator.mediaDevices?.getUserMedia==="function";}
export function spokenMatch(transcript:string,aliases:readonly string[]){const clean=(s:string)=>s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/g," ").trim();return !!clean(transcript)&&aliases.some(x=>clean(x)===clean(transcript));}
export function createOralCapture(){
 let epoch=0,stream:MediaStream|null=null,recorder:MediaRecorder|null=null,context:AudioContext|null=null,levelTimer:ReturnType<typeof setInterval>|null=null,timer:ReturnType<typeof setTimeout>|null=null,release:(()=>void)|null=null,requestFinish:(()=>void)|null=null;
 function clean(){if(levelTimer!==null)clearInterval(levelTimer);levelTimer=null;if(context){void context.close().catch(()=>{});context=null;}if(timer!==null)clearTimeout(timer);timer=null;stream?.getTracks().forEach(t=>t.stop());stream=null;release?.();release=null;requestFinish=null;}
 function stop(){epoch++;const r=recorder;recorder=null;if(r){r.ondataavailable=null;r.onstop=null;r.onerror=null;if(r.state!=="inactive")try{r.stop();}catch{}}clean();}
 function start(locale:string,receive:(state:"recognised"|"unavailable",text?:string)=>void,examples?:readonly string[],captureEnded?:()=>void,preview?:{recorded:(blob:Blob,seconds:number)=>void;level:(rms:number)=>void}){
  stop();const mine=epoch;
  if(!oralAvailable()){receive("unavailable");return;}
  requestFinish=()=>{stop();receive("unavailable");};
  void (async()=>{try{
   const mic=await navigator.mediaDevices.getUserMedia({audio:true});
   if(mine!==epoch){mic.getTracks().forEach(t=>t.stop());return;}
   stream=mic;release=beginSpeechDucking();const started=performance.now();if(preview)try{context=new AudioContext();const source=context.createMediaStreamSource(mic),analyser=context.createAnalyser();source.connect(analyser);analyser.fftSize=1024;const samples=new Float32Array(analyser.fftSize);void context.resume().catch(()=>{});levelTimer=setInterval(()=>{if(mine!==epoch)return;analyser.getFloatTimeDomainData(samples);let sum=0;for(const x of samples)sum+=x*x;preview.level(Math.sqrt(sum/samples.length));},120);}catch{}const parts:Blob[]=[];const r=new MediaRecorder(mic);recorder=r;
   r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
   r.onerror=()=>{if(mine!==epoch)return;stop();receive("unavailable");};
   r.onstop=()=>{if(mine!==epoch)return;recorder=null;const blob=new Blob(parts,{type:r.mimeType||parts[0]?.type});clean();if(blob.size)preview?.recorded(blob,(performance.now()-started)/1000);void import("./speech-recognition").then(({recogniseRecordedSpeech})=>recogniseRecordedSpeech(blob,locale,crypto.randomUUID(),undefined,()=>mine===epoch)).then(result=>{if(mine!==epoch)return;receive(result.quality==="usable"?"recognised":"unavailable",result.text??undefined);}).catch(()=>{if(mine===epoch)receive("unavailable");});};
   requestFinish=()=>{if(mine!==epoch||r.state!=="recording")return;requestFinish=null;captureEnded?.();if(timer!==null)clearTimeout(timer);timer=null;r.stop();};
   r.start(250);timer=setTimeout(()=>requestFinish?.(),Math.min(15000,recordingLimitMs(examples)));
  }catch{if(mine===epoch){stop();receive("unavailable");}}})();
 }
 function finishCapture(){requestFinish?.();}
 return {start,stop,finishCapture};
}
