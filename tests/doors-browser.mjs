import {chromium} from "playwright";
import assert from "node:assert/strict";
import {lessons,clueText,animals,colours,places} from "../src/lib/collections/enchanted-doors.ts";
const url="http://127.0.0.1:5173/tests/doors.html";
for(let n=0;n<40;n++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const browser=await chromium.launch({channel:"chrome",headless:true});
try{await Promise.all(["en-GB","en-US","es-ES"].map(async(locale,k)=>{
 const p=await browser.newPage({viewport:k===1?{width:1280,height:800}:{width:360,height:640},reducedMotion:"reduce"});
 await p.addInitScript(()=>{
  const names=new WeakMap(),raw=Response.prototype.arrayBuffer,decode=AudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start;
  window.gameCues=[];
  Response.prototype.arrayBuffer=async function(){const bytes=await raw.call(this);names.set(bytes,this.url.split("/").pop());return bytes;};
  AudioContext.prototype.decodeAudioData=async function(bytes,...args){const result=await decode.call(this,bytes,...args);names.set(result,names.get(bytes));return result;};
  AudioBufferSourceNode.prototype.start=function(...args){
   const name=names.get(this.buffer);
   if(["cd-tick.mp3","games-start.mp3","games-end.mp3","games-results.mp3"].includes(name))window.gameCues.push(name);
   return start.apply(this,args);
  };
 });
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 p.setDefaultTimeout(9000);
 await p.route("https://**/*",r=>r.abort());
 const click=name=>p.getByRole("button",{name,exact:true}).click();
 const fit=async()=>assert.ok(await p.locator(".room-playing").evaluate(el=>el.scrollHeight<=el.clientHeight+2&&el.scrollWidth<=el.clientWidth+2),"overflow "+locale);
 try{
 await p.goto(url+"?"+locale);
 await p.locator("button.room-item").first().click();
 await click("Conhecer as pistas");
 const lang=k===2?1:0;
 for(const rows of lessons){
  await fit();await click("Praticar");
  const prompt=await p.locator(".ed-lesson [role=status] span").innerText();
  const i=rows.findIndex(c=>clueText(c)[lang]===prompt);
  assert.ok(i>=0);await p.locator(".ed-lesson>button").nth(i).click();
  await click(rows===lessons.at(-1)?"Jogar":"Continuar");
 }
 async function start(){
  for(const name of ["3","2","1","GO!"])await p.getByText(name,{exact:true}).first().waitFor();
  await p.locator(".ed-choice").first().waitFor();
 }
 async function solve(){
  await click("Usar texto");
  const lines=[];
  const clues=p.locator(".ed-tools button[aria-pressed]");
  for(let i=0;i<await clues.count();i++){
   await clues.nth(i).click();lines.push(await p.locator(".ed-clue strong").innerText());
  }
  const opts=await p.locator(".ed-choice").evaluateAll(ds=>ds.map(d=>d.ariaLabel));
  const ok=opts.map(label=>lines.every(line=>{
   for(const [a,terms] of [colours,animals,places].entries())for(const [v,t] of terms.entries()){
    for(const negative of a===2?[false]:[true,false]){
     if(clueText({axis:a,value:v,negative})[lang]===line)return label.includes(t[2])!==negative;
    }
   }
   throw Error(line);
  }));
  assert.equal(ok.filter(Boolean).length,1);return ok;
 }
 await start();
 for(let i=0;i<5;i++){
  const ok=await solve();await fit();
  await p.locator(".ed-choice").nth(ok.indexOf(true)).click();
  await click(i===4?"Ver resultado":"Próxima sala");
 }
 await p.getByText("Fim!",{exact:true}).waitFor();await p.getByText("5/5",{exact:true}).waitFor();
 await fit();await click("Jogar novamente");await start();
 for(let i=0;i<3;i++){
  const ok=await solve();
  const buttons=p.locator(".ed-choice");
  for(let j=0;j<ok.length;j++)if(!ok[j]&&await buttons.nth(j).isEnabled()){await buttons.nth(j).click();break;}
  await p.locator(".ed-chase").evaluate(img=>img.decode());await fit();
  await click(i===2?"Ver resultado":"Tentar novamente");
  if(i===1){await buttons.nth(ok.indexOf(true)).click();await click("Próxima sala");}
 }
 await p.getByText("Fim!",{exact:true}).waitFor();await p.getByText("1/5",{exact:true}).waitFor();
 await p.locator(".hunt-result .secondary").click();await p.locator("button.room-item").first().waitFor();
 const sequence=["cd-tick.mp3","cd-tick.mp3","cd-tick.mp3","games-start.mp3","games-end.mp3","games-results.mp3"];
 assert.deepEqual(await p.evaluate(()=>window.gameCues),[...sequence,...sequence]);
 assert.deepEqual(errors,[]);console.log("PASS",locale,"learning, countdown, five rooms, replay, loss, artwork, results, exit");
 }catch(e){console.error(locale,await p.locator("body").innerText(),errors);await p.screenshot({path:"doors-"+locale+".png"});throw e;}
}));}finally{await browser.close();}
