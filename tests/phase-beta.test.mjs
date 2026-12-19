import test from "node:test";
import assert from "node:assert/strict";
import {phaseBetaPhases,phaseBetaBank,phaseBetaHash,phaseBetaPublicTask,phaseBetaStimulus,gradePhaseBetaText,gradePhaseBetaSpeech,gradePhaseBetaSpeechDetailed,phaseBetaSpeechModel} from "../supabase/functions/_shared/phase-beta.ts";
import {sharedSpokenLanguage} from "../supabase/functions/_shared/assessment-evidence.ts";
import {target} from "../src/lib/early-island.ts";
import {taughtChunks} from "../supabase/functions/_shared/island-revised-learning.ts";
const locales=["en-GB","en-US","es-ES","es-MX"],modes=["transfer","retention"];
const payload=(text,language,no_speech_prob=.02)=>({text,language,duration:1.4,segments:[{avg_logprob:-.1,no_speech_prob,compression_ratio:1.1}]});
test("one authored phase bank covers four independent modalities, taught scope and both stages",async()=>{
 assert.equal(phaseBetaPhases.length,10);
 for(const phase of phaseBetaPhases)for(const locale of locales)for(const mode of modes){
  // ES-MX frozen: official Cumprimentos challenge does not serve it (Etapa B).
  if(phase==="island.greet"&&locale==="es-MX"){assert.throws(()=>phaseBetaBank(phase,locale,mode),/locale_frozen/);continue;}
  const bank=phaseBetaBank(phase,locale,mode);assert.equal(new Set(bank.map(t=>t.modality)).size,4);
  assert.match(await phaseBetaHash(bank),/^[a-f0-9]{64}$/);
  for(const [i,t] of bank.entries()){
   assert.ok(taughtChunks(t.lesson,locale).includes(t.activity.chunk.id));
   const p=phaseBetaPublicTask(t,i,locale,mode);assert.equal(p.ordinal,i);assert.equal(p.modality,t.modality);assert.ok(!("activity" in p)&&!("chunk" in p)&&!("answer" in p));
   const a=t.activity,phrase=target(a.chunk,locale);
   if(t.modality==="speaking"){
    assert.equal(p.passage,null);assert.equal(gradePhaseBetaSpeech(t,bank,locale,payload(phrase,locale.startsWith("es")?"spanish":"english"),500),"correct");
    assert.equal(gradePhaseBetaSpeech(t,bank,locale,payload(phrase,"portuguese"),500),sharedSpokenLanguage(phrase,locale,"portuguese")?"correct":"inconclusive");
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
 assert.match(p.prompt.pt,/água ou café/);assert.match(p.prompt.en,/water or coffee/);assert.equal(p.scene,"cafe");
 const moderate={...payload("Agua por favor","spanish"),segments:[{avg_logprob:-.6,no_speech_prob:.1,compression_ratio:1.1}]};
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,moderate,500),"correct");
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,{...moderate,language:"portuguese"},500),"correct");
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,{...moderate,text:"Un café por favor"},500),"correct");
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
  const shared=sharedSpokenLanguage(phrase,locale,"portuguese");assert.equal(e.result,shared?"correct":"inconclusive");assert.equal(e.reason,shared?"checked":"language_uncertain");assert.equal(e.transcript,phrase);
 }
 assert.equal(gradePhaseBetaSpeechDetailed(task,bank,locale,payload("Agua por favor","spanish",.9),500,model).reason,"audio_uncertain");
 assert.equal(gradePhaseBetaSpeechDetailed(task,bank,locale,payload("Un café por favor","spanish"),500,model).result,"correct");
});

test("shared speech requires a correct full expression, supported language pair and reliable audio",()=>{
 for(const locale of ["es-ES","es-MX"]){
  const bank=phaseBetaBank("island.courtesy",locale,"transfer"),task=bank.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-water-please");
  for(const model of ["whisper-large-v3","whisper-large-v3-turbo"]){
   assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload("Água, por favor.","Portuguese"),500,model),"correct");
   for(const phrase of ["Não quero água","Quero água por favor","Por favor","Quisiera agua por favor","Água por favor agora"])assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload(phrase,"Portuguese"),500,model),"inconclusive",phrase);
   for(const language of ["english","french",null])assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload("Água, por favor.",language),500,model),"inconclusive");
   assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload("Água, por favor.","portuguese",.9),500,model),"inconclusive");
  }
 }
 const locale="en-GB",bank=phaseBetaBank("island.courtesy",locale,"transfer"),task=bank.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-water-please");
 assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload("Água, por favor.","english"),500),"inconclusive");
});

test("target-guided speech accepts both authorised requests, not unrelated replies, in the café transfer only",()=>{for(const locale of locales){const es=locale.startsWith("es"),lang=es?"spanish":"english",bank=phaseBetaBank("island.courtesy",locale,"transfer"),task=bank.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-water-please"),model=phaseBetaSpeechModel(true);
 for(const phrase of es?["Agua por favor","Un café por favor","Um café por favor","Café por favor"]:["Water please","A coffee please","Coffee please"]){assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload(phrase,lang),500,model,true),"correct",phrase);assert.notEqual(gradePhaseBetaSpeech(task,bank,locale,payload(phrase,lang,.9),500,model,true),"correct");}
 if(es){assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload("Um café por favor","Portuguese"),500,model,true),"correct");assert.notEqual(gradePhaseBetaSpeech(task,bank,locale,payload("Quero água por favor","spanish"),500,model,true),"correct");}
 for(const phrase of es?["No quiero agua","Dos cafés","Cerveza por favor"]:["I do not want water","Two coffees","Beer please"])assert.notEqual(gradePhaseBetaSpeech(task,bank,locale,payload(phrase,lang),500,model,true),"correct",phrase);
 const ret=phaseBetaBank("island.courtesy",locale,"retention"),rt=ret.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-water-please");if(rt)assert.notEqual(gradePhaseBetaSpeech(rt,ret,locale,payload(es?"Un café por favor":"A coffee please",lang),500,model,true),"correct");
}});


test("Spanish identity confirmation accepts ASR punctuation and omitted accent, never weak audio",()=>{const locale="es-ES",bank=phaseBetaBank("island.name",locale,"transfer"),task=bank.find(t=>t.modality==="speaking"&&t.activity.chunk.id==="island-ref-yes-ana");assert.ok(task);for(const phrase of ["Sí, soy Ana.","Si soy Ana.","Si me llamo Ana."])assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload(phrase,"spanish"),500,phaseBetaSpeechModel(false),true),"correct",phrase);assert.notEqual(gradePhaseBetaSpeech(task,bank,locale,payload("Si soy Ana.","spanish",.9),500,phaseBetaSpeechModel(false),true),"correct");assert.notEqual(gradePhaseBetaSpeech(task,bank,locale,payload("No soy Ana.","spanish"),500,phaseBetaSpeechModel(false),true),"correct");});


test("contextual origin instructions and equivalent first-person responses",()=>{
 const locale="es-ES";
 for(const phase of phaseBetaPhases)for(const mode of modes){
  const bank=phaseBetaBank(phase,locale,mode);
  for(const task of bank){
   const pub=phaseBetaPublicTask(task,0,locale,mode);
   assert.ok(pub.prompt?.pt&&pub.prompt?.en);
   if(task.activity.chunk.id!=="island-ref-from")continue;
   if(task.modality==="speaking"){
    assert.match(pub.prompt.pt,/Brasil/);
    for(const answer of ["Soy brasileño","Soy brasileña","Soy de Brasil"])assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload(answer,"spanish"),500),"correct");
    for(const answer of ["Soy mexicano","No soy brasileño","Ella es brasileña"])assert.notEqual(gradePhaseBetaSpeech(task,bank,locale,payload(answer,"spanish"),500),"correct");
    assert.equal(gradePhaseBetaSpeech(task,bank,locale,payload("Soy brasileño","spanish",.9),500),"inconclusive");
   }
   if(task.modality==="writing")assert.equal(gradePhaseBetaText(task,bank,locale,"Soy brasileña"),"correct");
  }
 }
});

test("official writing uses the written policy and never silently traps the learner",()=>{
 const locale="es-ES",bank=phaseBetaBank("island.name",locale,"transfer"),task=bank.find(t=>t.modality==="writing"&&t.activity.chunk.id==="island-ref-yes-ana");
 assert.ok(task);
 // Reported on device 19/12/2026: "Si soy ana" looped with no feedback. si/sí is a
 // protected pair, so the policy records a determined error and the run advances.
 assert.equal(gradePhaseBetaText(task,bank,locale,"Si soy ana"),"incorrect");
 assert.equal(gradePhaseBetaText(task,bank,locale,"Sí, soy Ana."),"correct");
 assert.equal(gradePhaseBetaText(task,bank,locale,"sí soy ana"),"correct");
 // Unrecognised paraphrase stays inconclusive (visible retry), never a false verdict.
 assert.equal(gradePhaseBetaText(task,bank,locale,"Claro que sou eu"),"inconclusive");
 // Tolerable spelling (non-protected accent) advances as correct with a note upstream.
 const need=phaseBetaBank("island.need",locale,"transfer"),coffee=need.find(t=>t.modality==="writing"&&t.activity.chunk.id==="island-ref-coffee");
 assert.ok(coffee);assert.equal(gradePhaseBetaText(coffee,need,locale,"un cafe por favor"),"correct");
});
