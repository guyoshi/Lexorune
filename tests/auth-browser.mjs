import assert from "node:assert/strict";
import {chromium,devices} from "playwright";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const origin="http://127.0.0.1:5173";
const api="https://studio-fixture.supabase.co";
for(let i=0;i<40;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const now=Math.floor(Date.now()/1000),user={id:"e030b2b2-7ac0-4b1f-8ca0-55f34e252571",aud:"authenticated",role:"authenticated",email:"fixture@example.invalid",app_metadata:{},user_metadata:{},created_at:"2026-01-01T00:00:00Z"};
const enc=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
const session={access_token:enc({alg:"HS256",typ:"JWT"})+"."+enc({sub:user.id,exp:now+3600,role:"authenticated"})+".fixture",refresh_token:"fixture-only",token_type:"bearer",expires_in:3600,expires_at:now+3600,user};
async function network(c,google=false,admin=false){
 let savedProfile=null;
 await c.route(api+"/**",async route=>{
 const req=route.request(),path=new URL(req.url()).pathname,headers={"access-control-allow-origin":origin,"access-control-allow-headers":"*","access-control-allow-methods":"GET,POST,PATCH,OPTIONS,DELETE","content-type":"application/json"};
 if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
 if(path==="/auth/v1/settings")return route.fulfill({headers,json:{external:{google}}});
 if(path==="/auth/v1/token")return route.fulfill({headers,json:session});
 if(path==="/auth/v1/signup"){const data=req.postDataJSON()?.data??{};return route.fulfill({headers,json:{...session,user:{...user,user_metadata:data}}});}
 if(path==="/auth/v1/user")return route.fulfill({headers,json:user});
 if(path==="/functions/v1/studio"){
  if(admin){const action=req.postDataJSON()?.action;await new Promise(r=>setTimeout(r,action==="snapshot"?850:450));return route.fulfill({headers,json:action==="snapshot"?{admin:true,metrics:{profiles:0,onboarded:0,active7:0,started7:0,completed7:0,review7:0,daily:[]},validations:[],asOf:"2026-12-10T00:00:00Z"}:{admin:true}});}
  return route.fulfill({headers,json:{admin:false}});
 }
 if(path==="/rest/v1/profiles"){if(req.method()==="POST"||req.method()==="PATCH"){savedProfile={...savedProfile,...req.postDataJSON()};return route.fulfill({headers,json:savedProfile});}return route.fulfill({headers,json:savedProfile});}
 return route.fulfill({headers,json:[]});
 });
}
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 for(const [name,opts] of [["desktop",{viewport:{width:1366,height:768}}],["mobile",{...devices["Pixel 7"]}],["compact",{viewport:{width:360,height:640},isMobile:true,hasTouch:true}]]){
 const c=await browser.newContext({...opts,colorScheme:"dark",locale:"pt-BR"});await network(c,name==="desktop");const p=await c.newPage();await p.goto(origin);
 const start=p.getByRole("button",{name:"Começar agora",exact:true});
 await start.waitFor();assert.equal(await p.locator("form").count(),0);assert.equal(await p.locator("html").getAttribute("data-theme"),"light");assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),"light");assert.equal(await p.locator('meta[name="theme-color"]').getAttribute("content"),"#E8F6FF");
 const b=await start.boundingBox();assert.ok(b&&b.y+b.height<=await p.evaluate(()=>innerHeight),"primary CTA below fold "+name);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
 await p.screenshot({path:"auth-"+name+".png",fullPage:true});
 await start.click();await p.getByRole("heading",{name:"Qual idioma quer aprender?"}).waitFor();await p.getByRole("button",{name:/English.*Reino Unido/}).click();
 await p.getByRole("heading",{name:"Criar conta",exact:true}).waitFor();assert.ok(await p.locator("#email").isVisible());
 const google=p.getByRole("button",{name:"Continuar com Google"});if(name==="desktop")await google.waitFor();else assert.equal(await google.count(),0);
 await p.getByRole("button",{name:"Voltar ao login",exact:true}).click();
 await p.getByRole("heading",{name:"Entrar",exact:true}).waitFor();
 await c.close();
 }
 const c=await browser.newContext({...devices["Pixel 7"],locale:"pt-BR"});await network(c);const p=await c.newPage();await p.goto(origin);
 await p.getByRole("button",{name:"Começar agora",exact:true}).click();
 await p.getByRole("button",{name:/English.*Reino Unido/}).click();
 await p.locator("#email").fill("fixture@example.invalid");await p.locator("#password").fill("fixture-password-only");
 const passwordInputs=p.locator('input[type="password"]');if(await passwordInputs.count()>1)await passwordInputs.nth(1).fill("fixture-password-only");
 await p.getByRole("button",{name:"Criar conta",exact:true}).click();
 await p.getByRole("heading",{name:"Como podemos chamar você?"}).waitFor();
 await p.getByRole("textbox",{name:"Seu nome"}).fill("Teste");
 const question=p.locator(".wizard-question");
 assert.equal(await question.evaluate(el=>getComputedStyle(el).animationName),"wizard-question-in");
 await p.getByRole("button",{name:"Continuar",exact:true}).evaluate(el=>{el.click();el.click();});
 await p.getByRole("heading",{name:"De onde você vem?"}).waitFor();
 await p.locator(".wizard-progress-heading button").click();await p.getByRole("heading",{name:"Como podemos chamar você?"}).waitFor();
 assert.equal(await p.getByRole("textbox",{name:"Seu nome"}).inputValue(),"Teste");
 await p.getByRole("button",{name:"Continuar",exact:true}).click();
 await p.locator("#origin").selectOption("BR");await p.getByRole("button",{name:"Continuar",exact:true}).click();
 await p.getByRole("heading",{name:"Conhece outros idiomas? (opcional)"}).waitFor();
 await p.getByRole("button",{name:"Pular",exact:true}).click();
 await p.getByRole("heading",{name:"O que você já sabe?"}).waitFor();
 assert.equal(await p.getByRole("heading",{name:"Qual idioma quer aprender?"}).count(),0);
 assert.equal(await p.locator("#adventure-ui-language").count(),0);
 assert.equal(await p.evaluate(id=>localStorage.getItem("lexorune:first-target:"+id),user.id),"en-GB");
 await c.close();
 // Check the same wizard on desktop and with the OS motion preference enabled.
 for(const reducedMotion of ["no-preference","reduce"]){const dc=await browser.newContext({viewport:{width:1366,height:768},locale:"pt-BR",reducedMotion});await network(dc);const dp=await dc.newPage();await dp.goto(origin);await dp.getByRole("button",{name:"Já tenho uma conta",exact:true}).click();await dp.locator("#email").fill("fixture@example.invalid");await dp.locator("#password").fill("fixture-password-only");await dp.getByRole("button",{name:"Entrar",exact:true}).click();await dp.getByRole("textbox",{name:"Seu nome"}).fill("Desktop");const animation=await dp.locator(".wizard-question").evaluate(el=>getComputedStyle(el).animationName);assert.equal(animation,reducedMotion==="reduce"?"none":"wizard-question-in");await dp.getByRole("button",{name:"Continuar",exact:true}).click();await dp.locator("#origin").selectOption("BR");await dp.screenshot({path:"auth-desktop-wizard-"+reducedMotion+".png"});await dc.close();}
 const adminContext=await browser.newContext({...devices["Pixel 7"],locale:"en-GB"});await network(adminContext,false,true);const ap=await adminContext.newPage();await ap.goto(origin);
 await ap.getByRole("button",{name:"I already have an account",exact:true}).click();
 await ap.locator("#email").fill("fixture@example.invalid");await ap.locator("#password").fill("fixture-password-only");
 const snapshotRequest=ap.waitForRequest(req=>req.url().includes("/functions/v1/studio")&&req.postDataJSON()?.action==="snapshot");
 await ap.getByRole("button",{name:"Sign in",exact:true}).click();await snapshotRequest;
 await ap.locator(".lexo-transition-overlay[data-phase=loading]").waitFor();assert.equal(await ap.locator(".lexo-transition-overlay").count(),1);assert.equal(await ap.getByText("Opening…",{exact:true}).count(),0);assert.equal(await ap.getByText("Checking access and data…",{exact:true}).count(),0);
 await ap.locator(".lexo-transition-overlay").waitFor({state:"detached"});await ap.getByRole("heading",{name:"Lexorune Studio",exact:true}).waitFor();await adminContext.close();
}finally{await browser.close();}
const dir=await mkdtemp(join(tmpdir(),"lexorune-auth-"));
try{
 let c=await chromium.launchPersistentContext(dir,{channel:"chrome",headless:true,colorScheme:"dark",locale:"pt-BR"});await network(c);let p=c.pages()[0]??await c.newPage();await p.goto(origin);
 await p.getByRole("button",{name:"Já tenho uma conta",exact:true}).click();
 await p.locator("#email").fill("fixture@example.invalid");await p.locator("#password").fill("fixture-password-only");await p.getByRole("button",{name:"Entrar",exact:true}).click();
 await p.locator(".signed-in").waitFor();await p.getByRole("heading",{name:"Como podemos chamar você?"}).waitFor();assert.equal(await p.locator("html").getAttribute("data-theme"),"light");assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),"light");
 await p.waitForFunction(()=>localStorage.getItem("lexorune:auth-session-seen")==="1"&&!!localStorage.getItem("sb-studio-fixture-auth-token"));
 await p.reload();await p.locator(".signed-in").waitFor();await c.close();
 c=await chromium.launchPersistentContext(dir,{channel:"chrome",headless:true,locale:"pt-BR"});await network(c);p=c.pages()[0]??await c.newPage();await p.goto(origin);await p.locator(".signed-in").waitFor();
 assert.equal(await p.getByRole("button",{name:"Começar agora",exact:true}).count(),0);
 await p.evaluate(()=>{localStorage.removeItem("sb-studio-fixture-auth-token");localStorage.setItem("lexorune:auth-session-seen","1");});await p.reload();
 await p.getByRole("heading",{name:"Não foi possível recuperar sua sessão"}).waitFor();await p.getByRole("button",{name:"Entrar novamente"}).click();await p.getByRole("heading",{name:"Entrar",exact:true}).waitFor();
 await c.close();
 console.log("Synthetic desktop profile reopened without login; missing session offers explicit recovery.");
}finally{await rm(dir,{recursive:true,force:true});}
