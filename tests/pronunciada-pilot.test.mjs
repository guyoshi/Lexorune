import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {parseLocalPronunciationResult,localPronunciationSupported} from "../src/lib/local-pronunciation.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const sample={prob:.7,words:[{text:"Good",prob:.9,omitted:false},{text:"morning",prob:.2,omitted:false}],warnings:[]};
test("local results validate real probabilities and suggest a single uncertain word, not mastery",()=>{
 assert.equal(parseLocalPronunciationResult(sample).focus,1);
 assert.equal(parseLocalPronunciationResult({...sample,warnings:["noisy"]}).focus,null);
 assert.equal(parseLocalPronunciationResult({...sample,words:[{text:"Good",prob:.1,omitted:true}]}).focus,null);
 for(const x of [null,{error:"not ready"},{...sample,prob:NaN},{...sample,words:[]},{...sample,words:[{text:"x",prob:2,omitted:false}]}])assert.throws(()=>parseLocalPronunciationResult(x));
 assert.equal(localPronunciationSupported(),false);
});
test("scoring stays in a disposable local worker and never approves a phase",()=>{
 const c=read("src/lib/local-pronunciation.ts"),w=read("public/pronunciada-worker.js"),p=read("src/PronunciationPractice.tsx");
 assert.match(c,/OfflineAudioContext\(1,Math.ceil\(audio.duration\*16000\),16000\)/);
 assert.match(c,/worker\.postMessage\(\{lang:variant.slice\(0,2\),phrase,samples\},\[samples.buffer\]\)/);
 assert.match(c,/worker.terminate\(\)/);
 assert.match(w,/createPronunciationScorer\(self.Module,model,bundle,1\)/);
 assert.match(w,/scorer.score\(samples,16000,target,0.3\)/);
 assert.match(w,/samples.fill\(0\)/);
 assert.doesNotMatch(w,/method:\s*["']POST|XMLHttpRequest|sendBeacon/);
 assert.match(p,/canAssess=\(!independent\|\|modelPractice\)/);
 assert.match(p,/captured.current=blob/);
 assert.match(p,/function discard\(\)\{cancelAssessment\(\)/);
 assert.doesNotMatch(p,/supabase|approve_phase|locale_phase_approvals/);
});
test("production packaging pins archive and respects static asset size",()=>{
 const s=read("scripts/prepare-pronunciada.py");
 assert.match(s,/568fda17cd0064dc49fd4ded480e5dd7c002e3a0/);
 assert.match(s,/b096f9a2c54b58a880e90b74bf75db7d4f27e513a7391f87c6e2eff82cd6bfa8/);
 assert.match(s,/CHUNK = 20 \* 1024 \* 1024/);
 assert.match(s,/if smoke:/);
 assert.match(s,/phones_for\(text,lang\)/);
 assert.match(read("scripts/prepare-pronunciada.mjs"),/process.env.CF_PAGES/);
});
