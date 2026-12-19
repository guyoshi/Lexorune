import assert from "node:assert/strict";
import {chromium} from "playwright";
import {contextualGreetingActivities,contextualGreetingPrompt} from "../src/lib/worlds/island/greeting-activities.ts";
import {lessonSituationalMeaningCue} from "../src/lib/worlds/island/reference-situational-cues.ts";
import {situationalCueLabel} from "../src/lib/situational-context.ts";
import {target} from "../src/lib/early-island.ts";
import {requiresOverheard} from "../src/lib/worlds/island/overheard-dialogues.ts";
import {islandLessonExpressions} from "../src/lib/natural-expressions.ts";
const origin="http://127.0.0.1:5173";
for(let i=0;i<40;i++){try{if((await fetch(origin+"/tests/studio-preview.html")).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]});
try{
 for(const variant of ["en-GB","en-US","es-ES","es-MX"])for(const ui of ["pt-BR","en-GB"]){
 const en=ui==="en-GB",l=(pt,gb)=>en?gb:pt,mobile=!en,theme=variant.endsWith("GB")||variant.endsWith("ES")?"light":"dark",viewport=mobile?{width:360,height:640}:{width:1280,height:800};
 const c=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:ui,colorScheme:theme,permissions:["microphone"]});
 await c.addInitScript(({theme,ui})=>{localStorage.setItem("lexorune:ui-locale",ui);},{theme,ui});
 await c.route("https://**/*",r=>r.abort()); // Deliberate external media/network loss. No learner writes or paid services.
 const p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(12000);
 await p.goto(origin+"/tests/studio-preview.html?greetings=1");
 await p.evaluate(theme=>{document.documentElement.dataset.theme=theme;},theme);
 const card=p.locator(".studio-card").filter({has:p.getByRole("heading",{name:l("Nova aula de Cumprimentos","New Greetings lesson"),exact:true})});
 const click=(pt,gb)=>card.getByRole("button",{name:l(pt,gb),exact:true}).click();
 await card.getByLabel(l("Variante da nova aula","New lesson variety")).selectOption(variant);
 await click("Experimentar nova aula","Try new lesson");await click("Iniciar aula","Start lesson");
 const practice=contextualGreetingActivities(variant,"practice");
 for(const [i,a] of practice.entries()){
  await card.locator('progress[value="'+i+'"]').waitFor();await card.locator('[data-kind="'+a.kind+'"]').waitFor();
  if(i===0){
   const b=card.locator(".lesson-primary");await b.scrollIntoViewIfNeeded();
   const pos=await b.boundingBox();assert.ok(pos&&pos.y>=0&&pos.y+pos.height<=viewport.height+2,"CTA not visible");
   assert.equal(await p.locator("html").getAttribute("data-theme"),theme);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),"horizontal overflow");
   await p.screenshot({path:"reference-"+variant+"-"+ui+"-"+theme+".png"});
  }
  if(a.kind==="discover")await click("Continuar","Continue");
  else if(a.kind==="repeat"){
   const advance=card.getByRole("button",{name:l("Já pratiquei","I've practised"),exact:true});assert.equal(await advance.isEnabled(),false);
   if(i===1&&variant==="en-GB"&&ui==="pt-BR"){
    // Real MediaRecorder in Chrome with a synthetic microphone, not a human pronunciation validation.
    const rec=card.locator(".round-audio-record");await rec.scrollIntoViewIfNeeded();const box=await rec.boundingBox();assert.ok(box);assert.equal(await rec.innerText(),"");assert.equal(Math.round(box.width),Math.round(box.height));const idleColor=await rec.evaluate(el=>getComputedStyle(el).backgroundColor);
    const assertFixed=async()=>{const current=await rec.boundingBox();assert.ok(current);assert.ok(Math.abs(current.x-box.x)<2&&Math.abs(current.y-box.y)<2,"microphone moved during the same activity");};
    for(let tap=1;tap<=3;tap++){await rec.tap();assert.equal(await rec.getAttribute("data-active"),"false");if(tap<3)assert.equal(await rec.locator(".record-gesture-hint").count(),0);}
    await rec.locator(".record-gesture-hint").waitFor({state:"attached"});assert.ok(await rec.locator(".record-gesture-hint").isVisible());await assertFixed();
    const touch=await c.newCDPSession(p);await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
    await card.getByRole("button",{name:"Solte para parar"}).waitFor();assert.equal(await rec.getAttribute("data-active"),"true");assert.equal(await rec.locator(".record-gesture-hint").count(),0);await assertFixed();await p.waitForTimeout(1400);assert.notEqual(await rec.evaluate(el=>getComputedStyle(el).backgroundColor),idleColor);await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await touch.detach();
    await card.getByRole("button",{name:"Apagar gravação"}).waitFor();assert.equal(await rec.getAttribute("data-active"),"false");await assertFixed();
    await p.waitForFunction(()=>!document.querySelector(".lesson-primary").disabled);
    await click("Apagar gravação","Delete recording");await p.waitForFunction(()=>document.querySelector(".lesson-primary").disabled);
   }
   await click("Não posso gravar agora","I can't record right now");
   if(i===1){await click("Voltar","Back");await card.getByRole("alertdialog").waitFor();await click("Continuar aula","Keep going");await card.locator('progress[value="2"]').waitFor();await click("Voltar","Back");await click("Sair","Leave");await click("Experimentar nova aula","Try new lesson");await click("Continuar de onde parei","Resume");}
  }else{
   if(a.kind==="listen"){await click("Não posso ouvir agora","I can't listen now");await card.locator(".choices").getByRole("button",{name:situationalCueLabel(lessonSituationalMeaningCue("island.greet",a.chunk.id,variant),ui),exact:true}).click();}
   else if(a.kind==="choose")await card.locator(".choices").getByRole("button",{name:target(a.chunk,variant),exact:true}).click();
   else {assert.ok((await card.innerText()).includes(contextualGreetingPrompt(variant,"practice",a,ui)),"writing step states the situation and the meaning: "+variant+" "+a.chunk.id);await card.getByLabel(l("Sua resposta","Your answer"),{exact:true}).fill(target(a.chunk,variant));}
   await click("Verificar","Check");await card.locator('.adaptive-feedback.correct,.lexo-audio-feedback[data-result="correct"]').waitFor();await click("Continuar","Continue");
  }
 }
 await click("Vamos praticar","Let’s practise");
 if(requiresOverheard("island.greet",variant)){
  await click("Ouvir conversa","Listen to conversation");
  const skip=card.getByRole("button",{name:l("Continuar sem avaliar escuta","Continue without assessing listening"),exact:true}),answer=card.locator(".choices").getByRole("button",{name:l("De manhã","In the morning"),exact:true});
  await skip.or(answer).first().waitFor();if(await skip.isVisible())await skip.click();else{await answer.click();await click("Continuar","Continue");}
 }
 for(const _ of islandLessonExpressions("island.greet",variant))await click("Continuar sem registrar esta prática","Continue without recording this practice");
 await card.getByRole("heading",{name:l("Na vida real","Real life"),exact:true}).waitFor();
 assert.equal(await card.getByRole("button",{name:l("Ouvir interlocutor","Listen to speaker")}).count(),1);
 for(let turn=0;turn<2;turn++)await click("Não posso gravar agora","I can't record right now");
 await click("Continuar","Continue");await card.getByRole("heading",{name:l("Crie frases","Make phrases"),exact:true}).waitFor();
 await click("Voltar","Back");await click("Sair","Leave");await click("Experimentar nova aula","Try new lesson");await card.getByRole("heading",{name:l("Crie frases","Make phrases"),exact:true}).waitFor();
 const creation=practice.find(x=>x.chunk.id==="greet-day");await card.getByLabel(l("Cumprimentar","Greet"),{exact:true}).fill(target(practice.find(x=>x.chunk.id==="morning").chunk,variant));await card.getByLabel(l("Despedir-se","Say goodbye"),{exact:true}).fill(target(creation.chunk,variant));await click("Verificar","Check");await click("Continuar","Continue");
 const optional=card.getByRole("button",{name:l("Pular reforço opcional","Skip optional practice"),exact:true}),challenge=card.getByRole("button",{name:l("Fazer desafio","Take challenge"),exact:true});await optional.or(challenge).first().waitFor();if(await optional.isVisible())await optional.click();await challenge.click();
 for(const mode of ["transfer","retention"]){
  if(mode==="retention"){assert.equal(await card.getByRole("button",{name:l("Revisão de 24h","24-hour review"),exact:true}).count(),0);await click("Simular 24h (apenas teste)","Simulate 24h (test only)");await click("Revisão de 24h","24-hour review");}
  for(const [i,a] of contextualGreetingActivities(variant,mode).entries()){await card.locator('progress[value="'+i+'"]').waitFor();assert.equal(await card.locator(".phrase").count(),0);if(a.kind==="repeat"){assert.equal(await card.getByRole("button",{name:l("Concluir fala","Finish speaking")}).isEnabled(),false);await click("Não posso gravar agora","I can't record right now");}else if(a.kind==="listen"){await click("Não posso ouvir agora","I can't listen now");await card.locator(".choices").getByRole("button",{name:situationalCueLabel(lessonSituationalMeaningCue("island.greet",a.chunk.id,variant),ui),exact:true}).click();await click("Continuar","Continue");}else if(a.kind==="choose"){await card.locator(".greeting-reading-text").waitFor();await card.locator(".choices").getByRole("button",{name:situationalCueLabel(lessonSituationalMeaningCue("island.greet",a.chunk.id,variant),ui),exact:true}).click();await click("Continuar","Continue");}else{assert.ok((await card.innerText()).includes(contextualGreetingPrompt(variant,mode,a,ui)),"writing step states the situation and the meaning: "+variant+" "+mode+" "+a.chunk.id);await card.getByLabel(l("Sua resposta","Your answer"),{exact:true}).fill(target(a.chunk,variant));await click("Continuar","Continue");}}
  await click("Continuar","Continue");await card.getByRole("heading",{name:l("Prévia concluída","Preview complete"),exact:true}).waitFor();await click("Continuar","Continue");
 }
 assert.equal(await card.locator(".phase-checklist").count(),0);await card.getByText(l("Refazer etapas","Repeat stages"),{exact:true}).click();await card.locator(".phase-replay-options").getByRole("button",{name:l("Na vida real","Real life"),exact:true}).click();await card.getByRole("heading",{name:l("Na vida real","Real life"),exact:true}).waitFor();for(let turn=0;turn<2;turn++)await click("Não posso gravar agora","I can't record right now");await click("Continuar","Continue");await card.getByText(l("Refazer etapas","Repeat stages"),{exact:true}).waitFor();assert.equal(await card.locator(".phase-checklist").count(),0);
 assert.deepEqual(errors,[]);await p.screenshot({path:"reference-"+variant+"-"+ui+"-complete.png"});
 console.log(variant,theme,ui,"full compact journey, media fallback, resume, oral gate and simulated retention passed");
 await c.close();
 }
}finally{await browser.close();}
