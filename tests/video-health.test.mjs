import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {videoHealthItems,validVideoHealthItem,checkVideo} from "../src/lib/video-health.ts";
import {inspectVideo,inspectVideoResource} from "../scripts/check-video-health.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const video=()=>new Response(new Uint8Array([26,69,223,163]),{status:206,headers:{"content-type":"video/webm"}});
test("video inventory includes both published assets and clearly separated previews",()=>{
 assert.ok(videoHealthItems.some(c=>c.scope==="preview"));
 assert.equal(new Set(videoHealthItems.map(c=>c.id)).size,videoHealthItems.length);
 assert.ok(videoHealthItems.every(validVideoHealthItem));
 const c=videoHealthItems[0];
 assert.equal(validVideoHealthItem({...c,src:"https://evil.example/clip.webm"}),false);
 assert.equal(validVideoHealthItem({...c,end:c.start+13}),false);
});
test("monitor distinguishes missing, temporary, invalid, redirect and bad captions",async()=>{
 const c={...videoHealthItems.find(c=>c.scope==="preview"),alternates:[]};
 assert.equal((await inspectVideo(c,async()=>video())).status,"available");
 assert.equal((await inspectVideo(c,async()=>new Response(null,{status:404}))).status,"missing");
 assert.equal((await inspectVideo(c,async()=>new Response(null,{status:503}))).status,"temporary-failure");
 assert.equal((await inspectVideo(c,async()=>new Response(null,{status:302,headers:{location:"https://evil.example"}}))).status,"redirect-review");
 assert.equal((await inspectVideo(c,async()=>new Response("SPA",{headers:{"content-type":"text/html"}}))).status,"wrong-media-type");
 assert.equal((await inspectVideo({...c,src:"https://evil.example/clip.webm"},async()=>{throw Error("unexpected request")})).status,"invalid-catalogue");
 const local={...c,scope:"lesson",src:"/media/native/fixture.mp4",captions:"/media/native/fixture.vtt",start:0,end:3};
 assert.equal((await inspectVideo(local,async u=>u.endsWith(".vtt")?new Response(null,{status:404}):video())).status,"captions-missing");
 assert.equal((await inspectVideoResource(c.src,"video",async()=>new Response(null,{headers:{"content-type":"video/webm"}}))).status,"empty-resource");
});
test("browser monitor respects abort, timeout and decoded-frame readiness",async()=>{
 const c=videoHealthItems.find(c=>c.scope==="preview");
 const controller=new AbortController();controller.abort();assert.equal(await checkVideo(c,controller.signal),"unavailable");
 const old=globalThis.document;let element,cleaned=false;
 globalThis.document={createElement:()=>element={readyState:2,videoWidth:320,currentTime:0,duration:20,seeking:false,pause(){},removeAttribute(){cleaned=true;},load(){}}};
 try{
  const checking=checkVideo(c,new AbortController().signal,100);
  element.onloadedmetadata();element.onseeked();assert.equal(await checking,"available");assert.equal(cleaned,true);
  assert.equal(await checkVideo(c,new AbortController().signal,1),"timeout");
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
test("Studio shows exceptions by default and daily media job includes videos",()=>{
 const ui=read("src/VideoHealthAdmin.tsx");
 assert.match(ui,/\(all\?videoHealthItems:problems\)/);
 assert.match(ui,/useState\(false\)/);
 assert.match(read("src/NativeExamplesAdmin.tsx"),/<VideoHealthAdmin\/>/);
 assert.match(read(".github/workflows/media-health.yml"),/scripts\/check-video-health\.mjs/);
 assert.match(read(".github/workflows/media-health.yml"),/video-health-report\.json/);
});

test("missing or rate-limited preview can recover using an actual alternate rendition, without approving it",async()=>{
 const c=videoHealthItems.find(c=>c.scope==="preview");const alt=c.alternates[0];
 for(const code of [404,410,429]){const result=await inspectVideo(c,async url=>url===alt?video():new Response(null,{status:code}));assert.equal(result.status,"alternative-available");assert.equal(result.replacementUrl,alt);assert.equal(result.primaryStatus,code===429?"temporary-failure":"missing");}
 assert.equal((await inspectVideo(c,async()=>new Response(null,{status:410}))).status,"missing");
});

test("Madrid preview permits only the declared public player resources",()=>{const c=videoHealthItems.find(x=>x.id==="review-educamadrid-adios");assert.ok(c);assert.ok(validVideoHealthItem(c));assert.ok(validVideoHealthItem({...c,src:c.alternates[0]}));assert.equal(validVideoHealthItem({...c,src:c.src+"&other=1"}),false);assert.equal(validVideoHealthItem({...c,id:"unrelated"}),false);});
