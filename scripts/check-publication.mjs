import assert from "node:assert/strict";
export const origin="https://lexorune.pages.dev";
const expected=process.env.EXPECTED_BUILD||process.env.GITHUB_SHA;
const maxAttempts=Number(process.env.PUBLICATION_ATTEMPTS??20);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(path,type){
 const u=new URL(path,origin);assert.equal(u.origin,origin);
 const r=await fetch(u,{cache:"no-store",signal:AbortSignal.timeout(20000)});
 assert.equal(new URL(r.url).origin,origin);assert.ok(r.ok,u.pathname+" HTTP "+r.status);
 assert.ok(type.test(r.headers.get("content-type")||""),u.pathname+" wrong MIME");
 return r;
}
async function inspect(){
 const root=await get("/?publication="+expected,/text\/html/);const html=await root.text();
 assert.equal(root.headers.get("x-frame-options")?.toUpperCase(),"DENY");
 const queue=[...html.matchAll(/<script[^>]+src=["']([^"']+\.js)["']/g)].map(x=>new URL(x[1],origin).href),seen=new Set(),parts=[];
 assert.ok(queue.length,"No entry JS");
 // Follow lazy chunks, not only the entry bundle. Limit work to same-origin Vite assets.
 while(queue.length&&seen.size<128){
  const batch=[];while(queue.length&&batch.length<8&&seen.size<128){const u=new URL(queue.shift());if(u.origin!==origin||!u.pathname.startsWith("/assets/")||!u.pathname.endsWith(".js")||seen.has(u.href))continue;seen.add(u.href);batch.push(u);}
  await Promise.all(batch.map(async u=>{const code=await (await get(u.href,/javascript/)).text();parts.push(code);for(const m of code.matchAll(/(?:\.\/|\/assets\/|assets\/)([A-Za-z0-9_-]+\.js)/g))queue.push(new URL("/assets/"+m[1],origin).href);}));
 }
 const js=parts.join("\n");
 assert.ok(js.includes(expected),"Expected commit not found in served bundle ("+expected+"); "+seen.size+" JS chunks checked");
 for(const marker of ["Lexorune Studio","Indicadores de aprendizagem","learning_metrics_v1","Praticar sem IA","Pular reforço opcional","studio-learning-metrics-v1","Biblioteca de exercícios"]){assert.ok(js.includes(marker),"Missing published feature: "+marker);}
 const manifest=await (await get("/manifest.webmanifest",/json|manifest/)).json();assert.equal(manifest.display,"standalone");assert.equal(manifest.start_url,"/");
 for(const size of [192,512]){const icon=manifest.icons.find(x=>x.sizes===size+"x"+size&&x.type==="image/png");assert.ok(icon);const bytes=new Uint8Array(await (await get(icon.src,/image\/png/)).arrayBuffer());assert.deepEqual([...bytes.slice(0,8)],[137,80,78,71,13,10,26,10]);}
 await get("/sw.js",/javascript/);await get("/offline.html",/text\/html/);
 const game=await get("/collections/games/mercado-encantado/index.html",/text\/html/);assert.notEqual(game.headers.get("x-frame-options")?.toUpperCase(),"DENY");assert.match(game.headers.get("content-security-policy")??"",/frame-ancestors\s+'self'/);
 // Negative unauthenticated smoke: no writes, no secrets, no account used.
 for(const [fn,body] of [["studio",{action:"learning_metrics_v1"}],["island-revised-learning",{action:"history"}]]){const r=await fetch("https://lhggfbxrwkgjeqpzdbzp.supabase.co/functions/v1/"+fn,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});assert.ok([401,403].includes(r.status),fn+" unauthenticated HTTP "+r.status);console.log(fn,"unauthenticated denied",r.status);}
 console.log("Published commit",expected,"verified in",seen.size,"JS chunks; feature markers, PWA assets, framing and unauthenticated denial passed.");
}
assert.match(expected??"",/^[a-f0-9]{40}$/i,"Expected full Git commit required");
assert.ok(Number.isInteger(maxAttempts)&&maxAttempts>=1&&maxAttempts<=30);
for(let attempt=1;attempt<=maxAttempts;attempt++){
 try{await inspect();break;}catch(e){console.log("Publication check",attempt+"/"+maxAttempts,e.message);if(attempt===maxAttempts)throw e;await sleep(15000);}
}
