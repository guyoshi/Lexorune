export type PronunciationWord={text:string;prob:number;omitted:boolean};
export type LocalPronunciationResult={prob:number;words:PronunciationWord[];warnings:string[];focus:number|null};
export type LocalPronunciationStatus="loading"|"scoring";
export function parseLocalPronunciationResult(raw:unknown):LocalPronunciationResult{
 if(!raw||typeof raw!=="object")throw Error("invalid result");
 const r=raw as Record<string,unknown>;
 const probability=(x:unknown):x is number=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1;
 if(r.error||!probability(r.prob)||!Array.isArray(r.words)||r.words.length<1||r.words.length>80||!Array.isArray(r.warnings)||r.warnings.some(w=>typeof w!=="string"))throw Error("invalid result");
 const words:PronunciationWord[]=r.words.map(w=>{
  if(!w||typeof w.text!=="string"||!w.text.trim()||w.text.length>100||!probability(w.prob)||typeof w.omitted!=="boolean")throw Error("invalid word");
  return {text:w.text,prob:w.prob,omitted:w.omitted};
 });
 // A conservative suggestion, not a pass/fail judgement or calibrated percentage.
 const warnings=r.warnings.slice(0,20) as string[];
 const candidates=words.map((w,i)=>({w,i})).filter(({w})=>!w.omitted&&w.prob<0.35).sort((a,b)=>a.w.prob-b.w.prob);
 return {prob:r.prob,words,warnings,focus:warnings.length?null:candidates[0]?.i??null};
}
export function localPronunciationSupported(){return typeof Worker!=="undefined"&&typeof WebAssembly!=="undefined"&&typeof AudioContext!=="undefined"&&typeof OfflineAudioContext!=="undefined"&&typeof crypto!=="undefined"&&!!crypto.subtle;}
export async function decodePronunciation(blob:Blob):Promise<Float32Array>{
 if(blob.size===0||blob.size>10*1024*1024)throw Error("invalid recording");
 const ctx=new AudioContext();
 let audio:AudioBuffer;
 try{audio=await ctx.decodeAudioData(await blob.arrayBuffer());}finally{await ctx.close().catch(()=>{});}
 if(!Number.isFinite(audio.duration)||audio.duration<0.2||audio.duration>13)throw Error("invalid duration");
 const off=new OfflineAudioContext(1,Math.ceil(audio.duration*16000),16000),src=off.createBufferSource();
 src.buffer=audio;src.connect(off.destination);src.start();
 return (await off.startRendering()).getChannelData(0).slice();
}
export async function assessPronunciation(blob:Blob,phrase:string,variant:string,signal:AbortSignal,onStatus:(s:LocalPronunciationStatus,progress?:number)=>void,labStrictness?:number):Promise<LocalPronunciationResult>{
 if(!localPronunciationSupported()||!["en-GB","en-US","es-ES","es-MX"].includes(variant)||!phrase.trim()||phrase.length>160)throw Error("unavailable");
 if(signal.aborted)throw Error("cancelled");
 onStatus("loading");
 const samples=await decodePronunciation(blob);
 if(signal.aborted){samples.fill(0);throw Error("cancelled");}
 return new Promise((resolve,reject)=>{
  const worker=new Worker("/pronunciada-worker.js");
  let finished=false;
  const timer=setTimeout(()=>finish(Error("timeout")),180000);
  function finish(error?:Error,result?:LocalPronunciationResult){
   if(finished)return;finished=true;clearTimeout(timer);signal.removeEventListener("abort",cancel);worker.terminate();
   if(error)reject(error);else resolve(result!);
  }
  function cancel(){finish(Error("cancelled"));}
  signal.addEventListener("abort",cancel,{once:true});
  if(signal.aborted){cancel();samples.fill(0);return;}
  worker.onerror=()=>finish(Error("unavailable"));
  worker.onmessage=e=>{
   const d=e.data;
   if(d?.type==="stage"){if(d.stage==="loading"||d.stage==="scoring")onStatus(d.stage,typeof d.loaded==="number"&&typeof d.total==="number"&&d.total>0?Math.min(100,Math.round(d.loaded/d.total*100)):undefined);}
   else if(d?.type==="error")finish(Error(d.code==="reference"?"reference":d.code==="quiet"?"quiet":"unavailable"));
   else if(d?.type==="result"){try{finish(undefined,parseLocalPronunciationResult(d.result));}catch{finish(Error("unavailable"));}}
   else finish(Error("unavailable"));
  };
  try{if(labStrictness===undefined)worker.postMessage({lang:variant.slice(0,2),phrase,samples},[samples.buffer]);else worker.postMessage({lang:variant.slice(0,2),phrase,samples,labStrictness},[samples.buffer]);}catch{finish(Error("unavailable"));}
 });
}
