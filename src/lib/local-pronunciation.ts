export type PronunciationPhone={ipa:string;prob:number;start?:number;end?:number};
export type PronunciationWord={text:string;prob:number;omitted:boolean;presentProb?:number;soundsProb?:number;start?:number;end?:number;phones?:PronunciationPhone[]};
export type LocalPronunciationResult={prob:number;words:PronunciationWord[];warnings:string[];focus:number|null};
export type LocalPronunciationStatus="loading"|"scoring";
export function parseLocalPronunciationResult(raw:unknown):LocalPronunciationResult{
 if(!raw||typeof raw!=="object")throw Error("invalid result");
 const r=raw as Record<string,unknown>;
 const probability=(x:unknown):x is number=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1;
 if(r.error||!probability(r.prob)||!Array.isArray(r.words)||r.words.length<1||r.words.length>80||!Array.isArray(r.warnings)||r.warnings.some(w=>typeof w!=="string"))throw Error("invalid result");
 const words:PronunciationWord[]=r.words.map(w=>{
  if(!w||typeof w.text!=="string"||!w.text.trim()||w.text.length>100||!probability(w.prob)||typeof w.omitted!=="boolean")throw Error("invalid word");
  const time=(x:unknown):x is number=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=13.1;
  const span=(x:{start?:unknown;end?:unknown})=>time(x.start)&&time(x.end)&&x.end>=x.start?{start:x.start,end:x.end}:{};
  // Optional upstream fields: an older or incomplete result must not fabricate acoustic evidence.
  const phones:PronunciationPhone[]|undefined=Array.isArray(w.phones)&&w.phones.length<=100?w.phones.flatMap((p:unknown)=>{
   if(!p||typeof p!=="object")return [];
   const q=p as Record<string,unknown>;
   return typeof q.ipa==="string"&&q.ipa.trim()&&q.ipa.length<=32&&probability(q.prob)?[{ipa:q.ipa,prob:q.prob,...span(q)}]:[];
  }):undefined;
  return {text:w.text,prob:w.prob,omitted:w.omitted,...span(w),...(probability(w.present_prob)?{presentProb:w.present_prob}:{}),...(probability(w.sounds_prob)?{soundsProb:w.sounds_prob}:{}),...(phones?.length?{phones}:{})};
 });
 // A conservative suggestion, not a pass/fail judgement or calibrated percentage.
 const warnings=r.warnings.slice(0,20) as string[];
 return {prob:r.prob,words,warnings,focus:pronunciationFocus(words,warnings)};
}
// The Studio can vary the presentation threshold without changing the engine scores.
export function pronunciationFocus(words:readonly PronunciationWord[],warnings:readonly string[],threshold=0.35):number|null{
 const limit=Number.isFinite(threshold)&&threshold>=0&&threshold<=1?threshold:0.35;
 if(warnings.length)return null;
 return words.map((w,i)=>({w,i})).filter(({w})=>!w.omitted&&w.prob<limit).sort((a,b)=>a.w.prob-b.w.prob)[0]?.i??null;
}
// Do not treat forced alignment as independent recognition or a calibrated verdict.
export function pronunciationFeedback(result:LocalPronunciationResult,phrase:string,threshold=0.35){
 const missing=result.words.filter(w=>w.omitted);
 const focus=pronunciationFocus(result.words,result.warnings,threshold);
 const naturalReduction=/^how are you[?!.]?$/i.test(phrase.trim());
 if(result.warnings.length)return {kind:"uncertain" as const,focus:null};
 if(missing.length)return {kind:"coverage" as const,focus:null};
 if(focus!==null&&naturalReduction)return {kind:"natural-variation" as const,focus:null};
 if(focus!==null)return {kind:"practice" as const,focus};
 return {kind:"no-signal" as const,focus:null};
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
 const samples=(await off.startRendering()).getChannelData(0).slice();
 for(let i=0;i<samples.length;i++){if(!Number.isFinite(samples[i]))throw Error("recording");samples[i]=Math.max(-1,Math.min(1,samples[i]));}
 return samples;
}
// One warm engine per mounted practice component; release on idle, error or exit.
export function createPronunciationEngine(){
 let worker:Worker|null=null,language="",idle:ReturnType<typeof setTimeout>|null=null;
 let pendingCancel:(()=>void)|null=null;
 let warming:Promise<boolean>|null=null,warmCancel:(()=>void)|null=null;
 function release(){if(idle!==null)clearTimeout(idle);idle=null;worker?.terminate();worker=null;language="";}
 function dispose(){warmCancel?.();pendingCancel?.();release();}
 // Start the public model/runtime while the learner is recording. Never send audio in warmup.
 function warm(variant:string):Promise<boolean>{
  if(!localPronunciationSupported()||!["en-GB","en-US","es-ES","es-MX"].includes(variant)||pendingCancel)return Promise.resolve(false);
  const lang=variant.slice(0,2);
  if(warming&&language===lang)return warming;
  if(warming)warmCancel?.();
  if(worker&&language!==lang)release();
  if(worker){if(idle!==null)clearTimeout(idle);idle=setTimeout(release,60000);return Promise.resolve(true);}
  try{worker=new Worker("/pronunciada-worker.js?engine=3");language=lang;}catch{return Promise.resolve(false);}
  const active=worker;
  const task=new Promise<boolean>(resolve=>{
   let finished=false;
   const timer=setTimeout(()=>finish(false),180000);
   function finish(ok:boolean){
    if(finished)return;finished=true;clearTimeout(timer);active.onmessage=null;active.onerror=null;active.onmessageerror=null;warmCancel=null;warming=null;
    if(ok)idle=setTimeout(release,60000);else release();
    resolve(ok);
   }
   warmCancel=()=>finish(false);
   active.onmessage=e=>{if(e.data?.type==="warmed")finish(true);else if(e.data?.type!=="stage")finish(false);};
   active.onerror=()=>finish(false);active.onmessageerror=()=>finish(false);
   try{active.postMessage({lang,warmup:true});}catch{finish(false);}
  });
  // A synchronous postMessage failure may already have released the worker.
  if(worker===active)warming=task;
  return task;
 }
 async function assess(blob:Blob,phrase:string,variant:string,signal:AbortSignal,onStatus:(s:LocalPronunciationStatus,progress?:number)=>void,labStrictness?:number):Promise<LocalPronunciationResult>{
  if(!localPronunciationSupported()||!["en-GB","en-US","es-ES","es-MX"].includes(variant)||!phrase.trim()||phrase.length>160)throw Error("unavailable");
  if(signal.aborted)throw Error("cancelled");
  onStatus("loading");
  let samples:Float32Array;
  try{samples=await decodePronunciation(blob);}catch{throw Error("recording");}
  if(warming)await warming;
  if(signal.aborted){samples.fill(0);throw Error("cancelled");}
  pendingCancel?.();
  const lang=variant.slice(0,2);
  if(worker&&language!==lang)release();
  if(idle!==null)clearTimeout(idle);idle=null;
  try{if(!worker){worker=new Worker("/pronunciada-worker.js?engine=3");language=lang;}}catch{samples.fill(0);throw Error("runtime");}
  const active=worker;
  return new Promise((resolve,reject)=>{
   let finished=false;
   const timer=setTimeout(()=>finish(Error("timeout")),180000);
   function finish(error?:Error,result?:LocalPronunciationResult){
    if(finished)return;finished=true;clearTimeout(timer);signal.removeEventListener("abort",cancel);
    active.onmessage=null;active.onerror=null;active.onmessageerror=null;pendingCancel=null;
    if(error){release();reject(error);}
    else{idle=setTimeout(release,60000);resolve(result!);}
   }
   function cancel(){finish(Error("cancelled"));}
   pendingCancel=cancel;signal.addEventListener("abort",cancel,{once:true});
   if(signal.aborted){samples.fill(0);cancel();return;}
   active.onerror=()=>finish(Error("runtime"));
   active.onmessageerror=()=>finish(Error("runtime"));
   active.onmessage=e=>{
    const d=e.data;
    if(d?.type==="stage"){if(d.stage==="loading"||d.stage==="scoring")onStatus(d.stage,typeof d.loaded==="number"&&typeof d.total==="number"&&d.total>0?Math.min(100,Math.round(d.loaded/d.total*100)):undefined);}
    else if(d?.type==="error")finish(Error(["reference","quiet","recording","assets","runtime","scoring"].includes(d.code)?d.code:"unavailable"));
    else if(d?.type==="result"){try{finish(undefined,parseLocalPronunciationResult(d.result));}catch{finish(Error("result"));}}
    else finish(Error("result"));
   };
   try{active.postMessage({lang,phrase,samples,labStrictness},[samples.buffer]);}catch{if(samples.byteLength)samples.fill(0);finish(Error("runtime"));}
  });
 }
 return {assess,warm,dispose};
}
