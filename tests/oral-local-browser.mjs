import assert from "node:assert/strict";
import {chromium,devices} from "playwright";
const origin="http://127.0.0.1:5173";
for(let i=0;i<60;i++){try{if((await fetch(origin+"/tests/oral-local-preview.html")).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 for(const [name,opts] of [["desktop",{viewport:{width:1366,height:768}}],["mobile-emulated",{...devices["Pixel 7"]}]]){
  const c=await browser.newContext(opts),outbound=[],p=await c.newPage();
  await c.route("**/*",route=>{const r=route.request(),u=new URL(r.url());if(u.origin!==origin||r.method()!=="GET"){outbound.push(u.origin+" "+r.method());return route.abort();}return route.continue();});
  await p.goto(origin+"/tests/oral-local-preview.html");
  const results=await p.evaluate(async()=>{
   const {betaDetectVoice}=await import("/src/lib/beta-vad.ts");
   const {encodeGuardianWav}=await import("/supabase/functions/_shared/guardian-wav.ts");
   const {toGuardianWav}=await import("/src/lib/guardian-recording.ts");
   const check=async(id,a)=>({id,...await betaDetectVoice(a)});
   const silent=encodeGuardianWav(new Float32Array(16000));
   const tone=encodeGuardianWav(Float32Array.from({length:32000},(_,i)=>.02*Math.sin(i/8)));
   const impulse=new Float32Array(32000);impulse[100]=.8;
   const rows=[await check("silence",silent),await check("tone",tone),await check("impulse",encodeGuardianWav(impulse))];
   for(const lang of ["en","pt","es"]){
    const r=await fetch("/tests/generated-oral/"+lang+".wav");if(!r.ok)throw Error("fixture");
    const wav=await toGuardianWav(await r.blob());rows.push(await check(lang,new Uint8Array(await wav.arrayBuffer())));
    rows.push(await check("silence-after-"+lang,silent));
   }
   return rows;
  });
  console.log(name,JSON.stringify(results));
  assert.deepEqual(outbound,[]);
  for(const row of results){
   assert.ok(row.detail&&row.detail.model==="silero-v5",JSON.stringify(row));
   if(row.id.startsWith("silence")||row.id==="tone"||row.id==="impulse")assert.equal(row.state,"no_speech",JSON.stringify(row));
   else assert.equal(row.state,"speech",JSON.stringify(row));
  }
  await c.close();
 }
}finally{await browser.close();}
