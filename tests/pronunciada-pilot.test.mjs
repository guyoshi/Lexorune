import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {parseLocalPronunciationResult,localPronunciationSupported,pronunciationFocus,pronunciationFeedback} from "../src/lib/local-pronunciation.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const sample={prob:.7,words:[{text:"Good",prob:.9,omitted:false},{text:"morning",prob:.2,omitted:false}],warnings:[]};
test("local results validate real probabilities and suggest a single uncertain word, not mastery",()=>{
 assert.equal(parseLocalPronunciationResult(sample).focus,1);
 assert.equal(parseLocalPronunciationResult({...sample,warnings:["noisy"]}).focus,null);
 assert.equal(parseLocalPronunciationResult({...sample,words:[{text:"Good",prob:.1,omitted:true}]}).focus,null);
 for(const x of [null,{error:"not ready"},{...sample,prob:NaN},{...sample,words:[]},{...sample,words:[{text:"x",prob:2,omitted:false}]}])assert.throws(()=>parseLocalPronunciationResult(x));
 assert.equal(localPronunciationSupported(),false);
});
test("scoring stays in a bounded reusable local worker and never approves a phase",()=>{
 const c=read("src/lib/local-pronunciation.ts"),w=read("public/pronunciada-worker.js"),p=read("src/PronunciationPractice.tsx");
 assert.match(c,/OfflineAudioContext\(1,Math.ceil\(audio.duration\*16000\),16000\)/);
 assert.match(c,/active\.postMessage\(\{lang,phrase,samples,labStrictness\},\[samples.buffer\]\)/);
 assert.match(c,/worker\?\.terminate\(\)/);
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

test("model repetition starts assessment automatically and does not request another opt-in",()=>{
 const p=read("src/PronunciationPractice.tsx");
 assert.match(p,/if\(canAssess&&q!=="quiet"&&q!=="clipped"\)void assess\(blob,q,"recording"\)/);assert.match(p,/if\(canAssess\)void engine.current\?\.warm\(variant\)/);
 assert.match(p,/recordQuality==="quiet"\|\|recordQuality==="clipped"/);
 assert.match(p,/canAssess=\(!independent\|\|modelPractice\)/);
 assert.match(p,/Tentar avaliar novamente/);
 assert.doesNotMatch(p,/Avaliação opcional · primeiro uso/);
});
test("versioned public pronunciation assets share a cache; never cache recordings or arbitrary requests",()=>{
 const s=read("public/sw.js");
 assert.match(s,/lexorune-pronunciada-v2/);
 assert.match(s,/request.method!=="GET"\|\|url.origin!==self.location.origin/);
 assert.match(s,/!url.search&&PACKAGE_PATHS.has\(url.pathname\)/);
 assert.match(s,/const fresh=pathname\.endsWith\("\.json"\)/);
 assert.match(s,/saved=await cache\.match\(request\);if\(saved&&!fresh\)return saved/);
 assert.match(s,/cache.put\(request,response.clone\(\)\)/);
 assert.match(s,/\[0,1,2\].map\(n=>/);
 assert.match(s,/\["en","es"\].flatMap/);
 assert.doesNotMatch(s,/cache.put\(request,.*audio/);
});

test("repeated scoring reuses one engine, failures and idle release resources, retry keeps audio",()=>{const c=read("src/lib/local-pronunciation.ts"),w=read("public/pronunciada-worker.js"),p=read("src/PronunciationPractice.tsx");assert.match(w,/if\(!scorer\)/);assert.match(w,/busy=false;\}/);assert.match(c,/idle=setTimeout\(release,60000\)/);assert.match(c,/if\(error\)\{release\(\);reject\(error\);\}/);assert.match(p,/engine.current\?\.dispose\(\);void assess\(\)/);assert.match(p,/Código do diagnóstico local/);});

test("Studio threshold changes the suggestion for the reported false-negative sample without changing raw scores",()=>{const result=parseLocalPronunciationResult({prob:.731,words:[{text:"Good",prob:.981,omitted:false},{text:"morning",prob:.481,omitted:false}],warnings:[]});assert.equal(result.focus,null);assert.equal(pronunciationFocus(result.words,[],.65),1);assert.equal(pronunciationFocus(result.words,[],.35),null);assert.equal(pronunciationFocus(result.words,["uncertain"],.65),null);assert.equal(result.words[0].prob,.981);assert.match(read("src/PronunciationPractice.tsx"),/pronunciationFeedback\(report,phrase,lab\?\.threshold\)/);assert.match(read("src/Studio.tsx"),/key=\{variant\+phrase\}/);});

test("optional real alignment and phone evidence is validated, never invented",()=>{
 const a=parseLocalPronunciationResult({...sample,words:[{text:"Thank",prob:.8,omitted:false,present_prob:.92,sounds_prob:.7,start:.1,end:.8,phones:[{ipa:"θ",prob:.4,start:.1,end:.2},{ipa:"x",prob:2},{ipa:"æ",prob:.9,start:2,end:1}]}]});
 assert.equal(a.words[0].presentProb,.92);assert.equal(a.words[0].soundsProb,.7);
 assert.deepEqual(a.words[0].phones,[{ipa:"θ",prob:.4,start:.1,end:.2},{ipa:"æ",prob:.9}]);
 assert.equal(parseLocalPronunciationResult(sample).words[0].phones,undefined);
});
test("pedagogical interpretation prioritises unconfirmed words and avoids overcorrecting known natural reductions",()=>{
 const report=parseLocalPronunciationResult({prob:.649,words:[{text:"How",prob:.793,omitted:false},{text:"are",prob:.726,omitted:false},{text:"you",prob:.430,omitted:false}],warnings:[]});
 assert.deepEqual(pronunciationFeedback(report,"How are you?",.65),{kind:"natural-variation",focus:null});
 assert.deepEqual(pronunciationFeedback({...report,words:[...report.words.slice(0,2),{...report.words[2],omitted:true}]},"How are you?",.65),{kind:"coverage",focus:null});
 assert.deepEqual(pronunciationFeedback(report,"Another reference",.65),{kind:"practice",focus:2});
 assert.equal(pronunciationFeedback({...report,warnings:["noise"]},"How are you?",.65).kind,"uncertain");
});
test("Studio compares same retained blob serially and does not remount on strictness changes",()=>{
 const p=read("src/PronunciationPractice.tsx"),s=read("src/Studio.tsx");
 assert.match(p,/const blob=captured.current;/);assert.match(p,/\[\.3,\.5,\.7,\.9\]/);
 assert.match(p,/await engine.current!\.assess\(blob,job.phrase,variant/);
 assert.match(p,/lab.references\?\.includes\(alternative\)/);
 assert.match(s,/key=\{variant\+phrase\}/);assert.doesNotMatch(s,/key=\{variant\+phrase\+strictness/);
});

test("voice history is an optional Studio sink, not learner telemetry",()=>{const p=read("src/PronunciationPractice.tsx"),s=read("src/Studio.tsx"),e=read("supabase/functions/studio/index.ts");assert.match(p,/if\(!lab\?\.onTest\|\|!id\)return/);assert.match(s,/onTest:saveTest/);assert.ok(e.indexOf("user.data.user.id!==uid")<e.indexOf('if(b.action==="voice_save")'));assert.match(e,/cleanVoiceResult\(b.result\)/);assert.match(e,/delete\(\).eq\("admin_id",uid\)/);assert.match(e,/b.confirm!==true/);});

test("worker warms before audio and reuses the loaded model",()=>{
 const c=read("src/lib/local-pronunciation.ts"),w=read("public/pronunciada-worker.js"),p=read("src/PronunciationPractice.tsx");
 assert.match(c,/active\.postMessage\(\{lang,warmup:true\}\)/);
 assert.match(c,/if\(warming\)await warming/);
 assert.match(c,/function dispose\(\)\{warmCancel\?\.\(\);pendingCancel\?\.\(\);release\(\);\}/);
 assert.match(w,/if\(warmup!==true\)/);
 assert.match(w,/if\(warmup===true\)\{reply=\{type:"warmed"\};\}else/);
 assert.match(p,/r.start\(250\).*engine.current\?\.warm\(variant\)/);
});
