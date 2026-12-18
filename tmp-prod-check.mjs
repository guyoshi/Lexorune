import {chromium} from "playwright";
const origin=process.argv[2]||"https://lexorune.pages.dev";
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 const c=await browser.newContext({locale:"pt-BR",viewport:{width:412,height:915}});
 const p=await c.newPage();
 const errors=[],failed=[];
 p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 p.on("pageerror",e=>errors.push("PAGEERROR "+e.message));
 p.on("requestfailed",r=>failed.push(r.url()+" "+(r.failure()?.errorText||"")));
 p.on("response",r=>{if(r.status()>=400)failed.push(r.status()+" "+r.url());});
 await p.goto(origin,{waitUntil:"domcontentloaded"});
 await p.waitForTimeout(3000);
 console.log("TITLE",await p.title());
 console.log("BOOT_SPLASH",await p.locator("#lexo-boot").count());
 console.log("ROOT_LEN",(await p.locator("#root").innerText()).length);
 console.log("HAS_START",await p.getByRole("button",{name:"Começar agora",exact:true}).count());
 console.log("ERRORS",JSON.stringify(errors));
 console.log("FAILED",JSON.stringify(failed));
 const js=await (await fetch(origin)).text();
 const m=js.match(/assets\/index-[A-Za-z0-9_-]+\.js/);
 console.log("INDEX_JS",m?.[0]);
 if(m){const src=await (await fetch(origin+"/"+m[0])).text();console.log("HAS_PLAYBACK_FRACTION",src.includes("playbackFraction"),"HAS_OWN_SECONDS",src.includes("ownSeconds"),"HAS_ORAL_CONSENT",src.includes("oral-consent"),"BYTES",src.length);}
 await c.close();
}finally{await browser.close();}
