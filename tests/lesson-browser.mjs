// Physical microphone and human retention are NOT simulated evidence.
// This tests real React UI, Web Audio decoding of a synthetic WAV, MediaRecorder
// with Chromium's fake capture device, and a preview clock (not learner receipts).
import assert from "node:assert/strict";
import {chromium,devices} from "playwright";
import {islandReferenceLessons,referenceActivities,referencePrompt} from "../src/lib/worlds/island/reference-lessons.ts";
import {contextualGreetingActivities,contextualGreetingPrompt} from "../src/lib/worlds/island/greeting-activities.ts";
import {lessonSituationalMeaningCue} from "../src/lib/worlds/island/reference-situational-cues.ts";
import {situationalCueLabel} from "../src/lib/situational-context.ts";
import {comprehensionCue} from "../src/lib/learning-cues.ts";
import {villageStudyPhases} from "../src/lib/village-study.ts";
import {villageReferenceActivities} from "../src/lib/worlds/village/reference-activities.ts";
import {islandLessonExpressions} from "../src/lib/natural-expressions.ts";
import {overheardForLesson,requiresOverheard} from "../src/lib/worlds/island/overheard-dialogues.ts";
import {dialogueChunk,dialoguePlan,taughtDialogueIds} from "../src/lib/worlds/island/reference-dialogues.ts";
import {compositionFor,checkComposition} from "../src/lib/worlds/island/reference-compositions.ts";
import {target} from "../src/lib/early-island.ts";
import {courseAudioKey} from "../src/lib/audio-key.ts";
import {villageRoute} from "../src/lib/village-preview.ts";
const [world,variant]=process.argv.slice(2);
assert.ok(["island","village","mic"].includes(world));
assert.ok(["en-GB","en-US","es-ES"].includes(variant));
const origin="http://127.0.0.1:5173";
for(let i=0;i<60;i++){try{if((await fetch(origin+"/tests/lesson-browser.html")).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const wav=Buffer.alloc(44+1600*2);
wav.write("RIFF",0);wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write("data",36);wav.writeUInt32LE(wav.length-44,40);
for(let i=0;i<1600;i++)wav.writeInt16LE(Math.round(1800*Math.sin(i*2*Math.PI*440/16000)),44+i*2);
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
const contexts=[];
try{
 for(const [name,opts] of [["desktop",{viewport:{width:1366,height:768}}],["mobile",devices["Pixel 7"]]]){
  const c=await browser.newContext({...opts,locale:"pt-BR",permissions:["microphone"]});
  await c.addInitScript(({asr})=>{localStorage.setItem("lexorune:ui-locale","pt-BR");if(asr)localStorage.setItem("lexorune:howto:v1:oral-consent:anon","1");Object.defineProperty(window,"speechSynthesis",{value:{getVoices:()=>[],cancel:()=>{}},configurable:true});},{asr:world==="mic"});
  const requests=[],writes=[],errors=[],asrCalls=[];let missing=false;
  await c.route("https://**/*",route=>route.abort());
  await c.route("https://studio-fixture.supabase.co/**",async route=>{
   const request=route.request(),path=new URL(request.url()).pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"GET,OPTIONS","access-control-allow-headers":"*"};
   if(request.method()==="OPTIONS")return route.fulfill({status:204,headers});
   if(request.method()==="GET"&&path.startsWith("/storage/v1/object/")){requests.push(path);return missing?route.fulfill({status:404,headers,json:{error:"synthetic missing clip"}}):route.fulfill({status:200,headers:{...headers,"content-type":"audio/wav"},body:wav});}
   // This RPC is a verified read-only capability probe (SQL SELECT); all other POSTs remain forbidden.
   if(request.method()==="POST"&&path==="/rest/v1/rpc/lexorune_feedback_available"){const body=request.postDataJSON();assert.ok(body===null||Object.keys(body).length===0);return route.fulfill({status:200,headers,json:false});}
   if(world==="mic"&&request.method()==="POST"&&path==="/functions/v1/guardian-audio-beta"){asrCalls.push(path);return route.fulfill({status:200,headers,json:{quality:name==="mobile"?"uncertain":"usable",transcript:variant.startsWith("es")?"Hola":"Hello",official:false,reason:name==="mobile"?"audio_uncertain":"checked"}});}
   if(request.method()!=="GET")writes.push(path);
   return route.fulfill({status:403,headers,json:{error:"fixture rejects all other calls"}});
  });
  const p=await c.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>{errors.push(e.message);console.error("PAGE ERROR",name,p.url(),e.stack??e.message);});contexts.push({c,p,name,requests,writes,errors,asrCalls,setMissing:v=>{missing=v;}});
 }
 const button=(p,name)=>p.getByRole("button",{name,exact:true});
 const click=async(p,name)=>button(p,name).click();
 const fit=async(p)=>{const d=await p.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert.ok(d.s<=d.w+2,JSON.stringify(d));};
 const steps=async(p,current,done)=>{await p.locator(`.phase-checklist li[data-step="${current}"].is-current`).waitFor();assert.equal(await p.locator(".phase-checklist li:visible").count(),3);assert.equal(await p.locator(".phase-checklist .is-done").count(),done);};
 const go=async(ctx,id,more="")=>{await ctx.p.goto(origin+"/tests/lesson-browser.html?variant="+variant+"&id="+id+"&theme="+(ctx.name==="mobile"?"dark":"light")+more);};
 const choice=async(p,a,id,mode)=>{assert.ok(a.options.some(x=>x.id===a.chunk.id),a.id);const meaning=a.kind==="listen"||id.startsWith("island.")&&mode!=="practice";const label=meaning?(id==="island.greet"?situationalCueLabel(lessonSituationalMeaningCue("island.greet",a.chunk.id,variant),"pt-BR"):id.startsWith("island.")?comprehensionCue(a.chunk,variant,"pt-BR"):a.chunk.meaning.pt):target(a.chunk,variant);await p.locator(".choices.exercise-choices").getByRole("button",{name:label,exact:true}).click();};
 const compose=async(p,id)=>{
  const spec=compositionFor(id),forms=spec.first.flatMap(a=>spec.second.filter(b=>!spec.distinct||a!==b).map(b=>[target(dialogueChunk(a,variant),variant),target(dialogueChunk(b,variant),variant)])),answer=forms.find(lines=>checkComposition(id,variant,lines));
  assert.ok(answer,id+" composition");const labels=id==="island.greet"?["Cumprimentar","Despedir-se"]:["Frase 1","Frase 2"];for(const [i,label] of labels.entries())await p.getByLabel(label,{exact:true}).fill(answer[i]);await click(p,"Verificar");await p.getByText("Combinação reconhecida!",{exact:true}).waitFor();await click(p,"Continuar");
 };
 const overheard=async(ctx,id)=>{
  if(!requiresOverheard(id,variant))return;
  const scene=overheardForLesson(id,variant)[0];assert.ok(scene,id);
  await click(ctx.p,"Ouvir conversa");
  await ctx.p.locator(".choices.exercise-choices").getByRole("button",{name:scene.choices[scene.correct].pt,exact:true}).click();
  await ctx.p.getByRole("status").filter({hasText:"Correto!"}).waitFor();
  await click(ctx.p,"Continuar");
 };
 const conversation=async(p,id)=>{
  const plan=dialoguePlan(id,variant);assert.ok(plan.turns.length>=2,id);
  for(const turn of plan.turns){if(turn.kind==="listen"){await click(p,"Ouvir interlocutor");await p.locator(".choices.exercise-choices").getByRole("button",{name:turn.choices[turn.correct],exact:true}).click();}else await click(p,"Não posso gravar agora");}
  await p.getByText("Interações verificadas:",{exact:false}).waitFor();await click(p,"Continuar");
 };
 const allIsland=["island.greet",...islandReferenceLessons.map(l=>l.id)];
 const runIslandBank=async(ctx,id,mode)=>{
  const p=ctx.p,bank=id==="island.greet"?contextualGreetingActivities(variant,mode):referenceActivities(id,variant,mode);
  for(const [i,a] of bank.entries()){
   await p.locator('.practice[data-kind="'+a.kind+'"] progress[value="'+i+'"]').waitFor();
   if(i===0){if(mode==="practice")await steps(p,"lesson",0);else assert.equal(await p.locator(".phase-checklist").count(),0);}
   if(a.kind==="discover"){if(a.chunk.id==="my-name"&&mode==="practice"){const switcher=p.locator(".chunk-switcher");await switcher.getByText("Experimente trocar o nome",{exact:true}).waitFor();await switcher.getByRole("button",{name:"Leo",exact:true}).click();assert.equal(await switcher.getByRole("button",{name:"Leo",exact:true}).getAttribute("aria-pressed"),"true");assert.equal(await switcher.locator("strong").textContent(),variant.startsWith("es")?"Me llamo Leo.":"My name is Leo.");assert.equal(await p.locator(".language-shortcut").count(),0);await switcher.getByRole("button",{name:"Eva",exact:true}).click();assert.equal(await switcher.locator("strong").textContent(),variant.startsWith("es")?"Me llamo Eva.":"My name is Eva.");}if(i===0&&mode==="practice"){const key=await courseAudioKey(variant,target(a.chunk,variant)),start=ctx.requests.length;await click(p,"Ouvir");await p.waitForFunction(()=>!!document.querySelector("button[aria-label=\'Parar áudio\']")||!!document.querySelector("button[aria-label=\'Ouvir\']"));for(let n=0;n<40&&!ctx.requests.slice(start).some(x=>x.endsWith(key));n++)await p.waitForTimeout(25);assert.ok(ctx.requests.slice(start).some(x=>x.endsWith(key)),id+" actual course key request");await button(p,"Ouvir").waitFor();}await click(p,"Continuar");continue;}
   if(a.kind==="repeat"){await click(p,"Não posso gravar agora");continue;}
   if(a.kind==="listen"){await click(p,"Ouvir");await choice(p,a,id,mode);}
   else if(a.kind==="choose")await choice(p,a,id,mode);
   else {const expected=id==="island.greet"?contextualGreetingPrompt(variant,mode,a,"pt-BR"):referencePrompt(id,a,mode,"pt-BR",variant);assert.ok((await p.locator(".practice").innerText()).includes(expected),"writing step states the situation and the meaning: "+id+" "+mode+" "+a.chunk.id);await p.getByLabel("Sua resposta",{exact:true}).fill(target(a.chunk,variant));}
   await click(p,mode==="practice"?"Verificar":"Continuar");
   if(mode==="practice"){await p.locator('[data-feedback="true"]').waitFor();await click(p,"Continuar");}
  }
  await click(p,mode==="practice"?"Vamos praticar":"Continuar");
 };
 const island=async(ctx,id)=>{
  const p=ctx.p;await go(ctx,id);await click(p,"Experimentar nova aula");await click(p,"Iniciar aula");await runIslandBank(ctx,id,"practice");await steps(p,"oral",1);await overheard(ctx,id);
  for(const _ of islandLessonExpressions(id,variant))await click(p,"Continuar sem registrar esta prática");
  await conversation(p,id);await steps(p,"create",2);await compose(p,id);
  const optional=button(p,"Pular reforço opcional"),challenge=button(p,"Fazer desafio");
  await optional.or(challenge).first().waitFor();if(await optional.isVisible())await optional.click();
  await challenge.click();await runIslandBank(ctx,id,"transfer");
  await p.getByRole("heading",{name:"Prévia concluída",exact:true}).waitFor();await p.getByText("Sem aprovação oficial por esta verificação.",{exact:false}).waitFor();await click(p,"Continuar");
  assert.equal(await button(p,"Revisão de 24h").count(),0,id+" retention starts early");
  await click(p,"Simular 24h (apenas teste)");await click(p,"Revisão de 24h");await runIslandBank(ctx,id,"retention");
  await p.getByRole("heading",{name:"Prévia concluída",exact:true}).waitFor();await click(p,"Continuar");await fit(p);
  assert.equal(await p.locator(".phase-checklist").count(),0);
 };
 const runVillageBank=async(ctx,phase,mode)=>{
  const p=ctx.p,bank=villageReferenceActivities(phase,variant,mode);
  for(const [i,a] of bank.entries()){
   await p.locator('[data-village-reference-stage="'+mode+'"] > progress[value="'+i+'"]').waitFor();
   if(a.kind==="discover"){await click(p,"Continuar");continue;}
   if(a.kind==="repeat"){await click(p,"Não posso gravar agora");continue;}
   if(a.kind==="listen"){await click(p,"Ouvir");await choice(p,a,phase.id,mode);}
   else if(a.kind==="choose")await choice(p,a,phase.id,mode);
   else await p.getByLabel("Sua resposta",{exact:true}).fill(target(a.chunk,variant));
   await click(p,mode==="practice"?"Verificar":"Continuar");await click(p,"Continuar");
  }
 };
 const village=async(ctx,phase)=>{
  const p=ctx.p;await go(ctx,phase.id);await click(p,"Começar aula");await runVillageBank(ctx,phase,"practice");
  await steps(p,"oral",1);await overheard(ctx,phase.id);await conversation(p,phase.id);await steps(p,"create",2);await compose(p,phase.id);
  const optional=button(p,"Pular reforço opcional"),challenge=button(p,"Iniciar desafio");
  await optional.or(challenge).first().waitFor();if(await optional.isVisible())await optional.click();
  await challenge.click();await runVillageBank(ctx,phase,"transfer");await p.getByText("Sem aprovação real.",{exact:false}).waitFor();
  await click(p,"Simular revisão de 24h");await runVillageBank(ctx,phase,"retention");await p.getByText("As tentativas não gravam domínio, retenção ou aprovação.",{exact:false}).waitFor();await fit(p);
  await click(p,"Voltar ao mapa de prévia");await p.getByRole("heading",{name:"Fixture complete — no account writes"}).waitFor();
 };
 const items=world==="mic"?[]:world==="island"?allIsland:villageStudyPhases(variant);
 // Alternate desktop/light and mobile/dark for the complete course. No fake ASR
 // or actual learner writes; all oral skips must remain without assessment.
 for(const [i,item] of items.entries()){const ctx=contexts[i%2];if(world==="island")await island(ctx,item);else await village(ctx,item);console.log("PASS",world,variant,ctx.name,typeof item==="string"?item:item.id);}
 if(world==="village"){
  const ctx=contexts[0],p=ctx.p;await go(ctx,"village.identity","&map=1");
  for(const phase of villageRoute(variant)){await p.getByRole("button",{name:phase.name[0],exact:true}).click();await p.getByRole("button",{name:"Começar aula",exact:true}).waitFor();await p.getByText("Ferramentas de teste do mapa",{exact:true}).click();await click(p,"Simular aprovação da fase (Studio)");}
  await button(p,"Desafio do Guardião").waitFor();
 }else if(world==="island"){
  // Exercise the real unavailable-media path separately and verify that it cannot
  // be credited as listening. No TTS voices are supplied by the fixture.
  const ctx=contexts[0];ctx.setMissing(true);await go(ctx,"island.greet","&missing=1");await click(ctx.p,"Ouvir conversa");
  await ctx.p.getByText("Áudio indisponível. Tente novamente; não conta como escuta.",{exact:true}).waitFor();await click(ctx.p,"Continuar sem avaliar escuta");await ctx.p.getByRole("heading",{name:"Fixture complete — no account writes"}).waitFor();ctx.setMissing(false);
 }
 if(world==="island"||world==="mic"){
  // Chromium fake device records a real MediaRecorder blob, not a human voice.
  for(const mc of world==="mic"?contexts:[contexts[0]]){
   const p=mc.p;await go(mc,"island.greet","&mic=1"+(world==="mic"?"&asr=1":""));await p.evaluate(()=>document.fonts.ready);
   const mobile=mc.name==="mobile",rec=p.locator(".round-audio-record");await rec.waitFor();assert.equal(await rec.getAttribute("data-record-mode"),mobile?"hold":"tap");await rec.scrollIntoViewIfNeeded();const before=await rec.boundingBox();assert.ok(before);
   let session=null;if(mc.name==="mobile"){session=await mc.c.newCDPSession(p);await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:before.x+before.width/2,y:before.y+before.height/2}]});}else await rec.click();
   await p.locator('.round-audio-record[data-active="true"]').waitFor();const during=await rec.boundingBox();assert.ok(during&&Math.abs(before.x-during.x)<1&&Math.abs(before.y-during.y)<1,"microphone moved during capture "+JSON.stringify({before,during}));
   await p.waitForTimeout(1000);if(session){await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await session.detach();}else await rec.click();
   const replay=button(p,"Ouvir minha gravação");await replay.waitFor();assert.equal(await rec.getAttribute("data-active"),"false");const after=await rec.boundingBox();assert.ok(after&&Math.abs(before.x-after.x)<1&&Math.abs(before.y-after.y)<1,"microphone moved after capture "+JSON.stringify({before,after}));
   if(world==="mic"){await p.locator(".speech-transcript summary").click();const transcribe=button(p,"Transcrever áudio");if(await transcribe.count())await transcribe.click();await p.locator(".speech-transcript-content p").filter({hasText:variant.startsWith("es")?"Hola":"Hello"}).waitFor();await p.getByText(mc.name==="mobile"?"Muito bem! Reconheci a frase.":"Muito bem! Você foi compreendido.",{exact:true}).waitFor();await p.waitForTimeout(1000);assert.equal(mc.asrCalls.length,1,"one recognition per recording");await p.locator(".speech-transcript summary").click();}
   await replay.click();await button(p,"Pausar gravação").waitFor();await click(p,"Pausar gravação");await click(p,"Apagar gravação");assert.equal(await replay.count(),0);if(world==="mic")assert.equal(mc.asrCalls.length,1,"replay/delete must not request ASR");console.log("PASS",variant,mc.name,"synthetic microphone capture / replay / deletion; no speech grading");
  }
 }
 for(const ctx of contexts){if(world!=="mic")assert.ok(ctx.requests.length>0,"no recorded audio requested");assert.deepEqual(ctx.writes,[],"preview wrote to server");assert.deepEqual(ctx.errors,[]);await ctx.p.screenshot({path:"lesson-"+world+"-"+variant+"-"+ctx.name+".png",fullPage:true});}
 console.log("Validated",items.length,"full preview journeys",world,variant,"using synthetic audio, explicit oral skips and simulated retention.");
}finally{await browser.close();}
