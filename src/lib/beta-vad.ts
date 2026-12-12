// Lazy-loaded, same-origin Silero legacy VAD via the upstream browser wrapper.
import {NonRealTimeVAD} from "@ricky0123/vad-web";
import modelURL from "../../node_modules/@ricky0123/vad-web/dist/silero_vad_legacy.onnx?url";
import wasmURL from "../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url";
import mjsURL from "../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url";
import {guardianWavDuration} from "../../supabase/functions/_shared/guardian-wav";
let detector:Promise<NonRealTimeVAD>|null=null;
let active=false;
export async function betaDetectVoice(bytes:Uint8Array):Promise<"speech"|"no_speech"|"unavailable">{
 if(guardianWavDuration(bytes)===null||active)return "unavailable";
 active=true;
 const samples=new Float32Array((bytes.length-44)/2),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(44+2*i,true)/32768;
 try{
  detector??=NonRealTimeVAD.new({modelURL,modelFetcher:async(path)=>{const u=new URL(path,location.href);if(u.origin!==location.origin)throw Error("external VAD asset");const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("VAD asset");return r.arrayBuffer();},ortConfig:ort=>{ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths={wasm:wasmURL,mjs:mjsURL};},positiveSpeechThreshold:.5,negativeSpeechThreshold:.35,minSpeechMs:250,redemptionMs:500,preSpeechPadMs:100});
  const engine=await detector;let speech=false;
  // Consume the generator entirely so its state resets between clips.
  for await(const part of engine.run(samples,16000)){if(part.audio.length>0)speech=true;}
  return speech?"speech":"no_speech";
 }catch{detector=null;return "unavailable";}finally{samples.fill(0);active=false;}
}
