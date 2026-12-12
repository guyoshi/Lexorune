// Silero v5 from the pinned existing package, directly on ONNX WASM.
import * as ort from "onnxruntime-web/wasm";
import modelURL from "../../node_modules/@ricky0123/vad-web/dist/silero_vad_v5.onnx?url";
import wasmURL from "../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url";
import mjsURL from "../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url";
import {guardianWavDuration} from "../../supabase/functions/_shared/guardian-wav";
import {betaVadSummary,betaVadSpeech} from "./beta-vad-policy";
import type {BetaVadSummary} from "./beta-vad-policy";
export type BetaVadResult={state:"speech"|"no_speech"|"unavailable";detail?:BetaVadSummary};
let detector:Promise<ort.InferenceSession>|null=null;
let active=false;
async function load(){
 const u=new URL(modelURL,location.href);if(u.origin!==location.origin)throw Error("external VAD asset");
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths={wasm:wasmURL,mjs:mjsURL};
 const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("VAD asset");
 return ort.InferenceSession.create(await r.arrayBuffer(),{executionProviders:["wasm"]});
}
export async function betaDetectVoice(bytes:Uint8Array):Promise<BetaVadResult>{
 if(guardianWavDuration(bytes)===null||active)return {state:"unavailable"};
 active=true;
 const samples=new Float32Array((bytes.length-44)/2),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(44+2*i,true)/32768;
 // Reset both recurrent state and 64-sample context on every recording.
 let state:ort.Tensor|undefined,sr:ort.Tensor|undefined;
 const context=new Float32Array(64),probs:number[]=[];
 try{
  detector??=load();const engine=await detector;
  state=new ort.Tensor("float32",new Float32Array(256),[2,1,128]);sr=new ort.Tensor("int64",new BigInt64Array([16000n]),[]);
  for(let i=0;i<samples.length;i+=512){
   const frame=new Float32Array(576);frame.set(context);frame.set(samples.subarray(i,i+512),64);
   const input=new ort.Tensor("float32",frame,[1,576]);let out:ort.InferenceSession.ReturnType|undefined;
   try{if(!state||!sr)throw Error("VAD state");const current:ort.Tensor=state;out=await engine.run({input,state:current,sr});const next:ort.Tensor|undefined=out.stateN;const p=out.output?.data[0];
    if(!next||typeof p!=="number"||!Number.isFinite(p)||p<0||p>1)throw Error("VAD result");
    probs.push(p);current.dispose();state=next;context.set(frame.subarray(512,576));
   }finally{input.dispose();out?.output?.dispose();if(out?.stateN&&out.stateN!==state)out.stateN.dispose();frame.fill(0);}
  }
  const detail=betaVadSummary(probs,samples.length);return {state:betaVadSpeech(detail)?"speech":"no_speech",detail};
 }catch{const broken=detector;detector=null;if(broken)void broken.then(s=>s.release()).catch(()=>{});return {state:"unavailable"};}
 finally{state?.dispose();sr?.dispose();context.fill(0);samples.fill(0);active=false;}
}
