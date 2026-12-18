import test from "node:test";
import assert from "node:assert/strict";
import {phaseBetaPhases,phaseBetaBank,phaseBetaHash,phaseBetaPublicTask,phaseBetaStimulus,gradePhaseBetaText,gradePhaseBetaSpeech,gradePhaseBetaSpeechDetailed,phaseBetaSpeechModel} from "../supabase/functions/_shared/phase-beta.ts";
import {target} from "../src/lib/early-island.ts";
import {taughtChunks} from "../supabase/functions/_shared/island-revised-learning.ts";
const locales=["en-GB","en-US","es-ES","es-MX"],modes=["transfer","retention"];
const payload=(text,language,no_speech_prob=.02)=>({text,language,duration:1.4,segments:[{avg_logprob:-.1,no_speech_prob,compression_ratio:1.1}]});
test("one authored phase bank covers four independent modalities, taught scope and both stages",async()=>{
 assert.equal(phaseBetaPhases.length,10);
 for(const phase of phaseBetaPhases)for(const locale of locales)for(const mode of modes){
  const bank=phaseBetaBank(phase,locale,mode);assert.equal(new Set(bank.map(t=>t.modality)).size,4);
  assert.match(await phaseBetaHash(bank),/^[a-f0-9]{64}$/);
  for(const [i,t] of bank.entries()){
   assert.ok(taughtChunks(t.lesson,locale).includes(t.activity.chunk.id));
   const p=phaseBetaPublicTask(t,i,locale,mode);assert.equal(p.ordinal,i);assert.equal(p.modality,t.modality);assert.ok(!("activity" in p)&&!("chunk" in p)&&!("answer" in p));
   const a=t.activity,phrase=target(a.chunk,locale);
   if(t.modality==="speaking"){
    assert.equal(p.passage,null);assert.equal(gradePhaseBetaSpeech(t,bank,locale,payload(phrase,locale.startsWith("es")?"spanish":"english"),500),"correct");
    assert.equal(gradePhaseBetaSpeech(t,bank,locale,payload(phrase,"portuguese"),500),"inconclusive");
    assert.equal(gradePhaseBetaSpeech(t,bank,locale,payload(phrase,locale.startsWith("es")?"spanish":"english",.9),500),"inconclusive");
    assert.throws(()=>gradePhaseBetaText(t,bank,locale,phrase));
   }else if(t.modality==="writing"){
    assert.equal(p.passage,null);assert.equal(gradePhaseBetaText(t,bank,locale,phrase),"correct");
   }else {
    const n=a.options.findIndex(x=>x.id===a.chunk.id);assert.equal(gradePhaseBetaText(t,bank,locale,n),"correct");assert.equal(gradePhaseBetaText(t,bank,locale,(n+1)%a.options.length),"incorrect");
    assert.equal(t.modality==="listening"?phaseBetaStimulus(t,locale):p.passage,phrase);
    if(t.modality==="listening")assert.equal(p.passage,null);
   }
  }
 }
});

test("short exact answer with usable automatic recognition passes; weaker mistakes are inconclusive",()=>{
 const locale="es-ES",bank=phaseBetaBank("island.courtesy",locale,"transfer");
 const task=bank.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-water-please");
 assert.ok(task);
 const p=phaseBetaPublicTask(task,0,locale,"transfer");
 assert.match(p.prompt.pt,/quer água/);assert.match(p.prompt.en,/want water/);assert.equal(p.scene,"cafe");
 const moderate={...payload("Agua por favor","spanish"),segments:[{avg_logprob:-.6,no_speech_prob:.1,compression_ratio:1.1}]};
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,moderate,500),"correct");
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,{...moderate,language:"portuguese"},500),"inconclusive");
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,{...moderate,text:"Un café por favor"},500),"inconclusive");
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,{...moderate,segments:[{avg_logprob:-.9,no_speech_prob:.1,compression_ratio:1.1}]},500),"inconclusive");
});

test("retry uses independent automatic ASR with the same conservative language checks and transparent reasons",()=>{
 const locale="es-ES",bank=phaseBetaBank("island.courtesy",locale,"transfer");
 const task=bank.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-water-please");
 assert.equal(phaseBetaSpeechModel(false),"whisper-large-v3-turbo");
 assert.equal(phaseBetaSpeechModel(true),"whisper-large-v3");
 const model=phaseBetaSpeechModel(true);
 for(const phrase of ["Agua por favor","Água por favor","Quisiera agua por favor","Un vaso de agua por favor"]){
  assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload(phrase,"spanish"),500,model),"correct");
  const e=gradePhaseBetaSpeechDetailed(task,bank,locale,payload(phrase,"portuguese"),500,model);
  assert.equal(e.result,"inconclusive");assert.equal(e.reason,"language_uncertain");assert.equal(e.transcript,phrase);
 }
 assert.equal(gradePhaseBetaSpeechDetailed(task,bank,locale,payload("Agua por favor","spanish",.9),500,model).reason,"audio_uncertain");
 assert.equal(gradePhaseBetaSpeechDetailed(task,bank,locale,payload("Un café por favor","spanish"),500,model).result,"inconclusive");
});
