/* Lexorune local pronunciation worker. Audio exists only in this worker's memory.
 * Upstream WASM and model are pinned and prepared at build time. */
"use strict";
const base="/pronunciada/v2/",revision="568fda17cd0064dc49fd4ded480e5dd7c002e3a0";
let busy=false,scorer=null,loadedLang=null,targets=null;
async function asset(path,format){
 const r=await fetch(base+path,{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
 if(!r.ok||/text\/html/i.test(r.headers.get("content-type")||""))throw Error("asset unavailable");
 return format==="json"?r.json():new Uint8Array(await r.arrayBuffer());
}
async function digest(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");}
self.onmessage=async e=>{
 if(busy)return;busy=true;
 const {lang,phrase,samples,smokeTarget,labStrictness,warmup}=e.data||{};
 let failure="recording",reply;
 try{
  if(!["en","es"].includes(lang))throw Error("invalid language");
  if(warmup!==true){
   if(typeof phrase!=="string"||!phrase.trim()||phrase.length>160||!(samples instanceof Float32Array)||samples.length<3200||samples.length>208000||samples.some(x=>!Number.isFinite(x)||Math.abs(x)>1.01))throw Error("invalid recording");
   if(Math.sqrt(samples.reduce((s,x)=>s+x*x,0)/samples.length)<0.004)throw Error("quiet recording");
  }
  failure="assets";
  if(scorer&&loadedLang!==lang)throw Error("language changed");
  if(!scorer){
  const manifest=await asset("manifest.json","json");
  if(manifest.protocol!==1||manifest.revision!==revision||manifest.modelSize!==52323977||!Array.isArray(manifest.modelParts)||manifest.modelParts.length!==3)throw Error("model unavailable");
  targets=await asset("targets/"+lang+".json","json");
  self.postMessage({type:"stage",stage:"loading"});
  const model=new Uint8Array(manifest.modelSize);let offset=0;
  for(let i=0;i<manifest.modelParts.length;i++){
   const p=manifest.modelParts[i];
   if(p.path!=="models/model-"+i+".bin"||!Number.isInteger(p.size)||p.size<1||p.size>20*1024*1024||offset+p.size>model.length||!/^[a-f0-9]{64}$/.test(p.sha256))throw Error("invalid model part");
   const data=await asset(p.path);if(data.length!==p.size||await digest(data)!==p.sha256)throw Error("invalid model checksum");
   model.set(data,offset);offset+=data.length;self.postMessage({type:"stage",stage:"loading",loaded:offset,total:model.length});
  }
  if(offset!==model.length)throw Error("incomplete model");
  const bundle=await asset("models/pronunciada-"+lang+".bin");
  failure="runtime";
  await new Promise((resolve,reject)=>{
   self.Module={locateFile:path=>base+path,onRuntimeInitialized:resolve,onAbort:()=>reject(Error("runtime unavailable"))};
   try{importScripts(base+"pronunciada.js",base+"pronunciada-wasm-main.js");}catch(err){reject(err);}
  });
  scorer=createPronunciationScorer(self.Module,model,bundle,1);
  if(scorer.language!==lang)throw Error("wrong language model");
  loadedLang=lang;
  }
  if(warmup===true){reply={type:"warmed"};}else{
  failure="reference";
  const target=smokeTarget===true?await asset("samples/"+lang+".target.json","json"):Object.hasOwn(targets,phrase)?targets[phrase]:null;
  if(!target||!Array.isArray(target.words)||!target.words.length)throw Error("reference unavailable");
  failure="scoring";
  self.postMessage({type:"stage",stage:"scoring"});
  const result=typeof labStrictness==='number'&&Number.isFinite(labStrictness)&&labStrictness>=0&&labStrictness<=1?scorer.score(samples,16000,target,labStrictness):scorer.score(samples,16000,target,0.3);
  if(result?.error)throw Error("scoring unavailable");
  reply={type:"result",result};
  }
 }catch(err){
  const message=err instanceof Error?err.message:"unavailable";
  const code=message==="reference unavailable"?"reference":message==="quiet recording"?"quiet":failure;
  if(!["reference","quiet","recording"].includes(code)){try{scorer?.free();}catch{}scorer=null;loadedLang=null;targets=null;}
  reply={type:"error",code};
 }finally{if(samples instanceof Float32Array)samples.fill(0);busy=false;}
 self.postMessage(reply);
};
