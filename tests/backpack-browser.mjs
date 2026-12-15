import assert from "node:assert/strict";
import {chromium} from "playwright";
const origin="http://127.0.0.1:5173";
for(let i=0;i<40;i++){try{if((await fetch(origin+"/tests/backpack-preview.html")).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 for(const [width,theme,language] of [[320,"light","pt-BR"],[390,"dark","en-GB"],[1366,"light","en-GB"]]){
  const context=await browser.newContext({viewport:{width,height:width>600?768:844},locale:language,reducedMotion:"reduce",isMobile:width<600,hasTouch:width<600});
  await context.addInitScript(lang=>localStorage.setItem("lexorune:ui-locale",lang),language);
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(origin+"/tests/backpack-preview.html?theme="+theme);
  const buttons=page.locator(".pack-object");await buttons.first().waitFor();assert.equal(await buttons.count(),8);
  const geometry=await buttons.evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect(),tag=el.querySelector(".pack-tag");return {id:el.dataset.object,x:r.x,y:r.y,w:r.width,h:r.height,tagW:tag.scrollWidth,tagClient:tag.clientWidth}}));
  for(const g of geometry){assert.ok(g.w>=44&&g.h>=44,JSON.stringify(g));assert.ok(g.x>=0&&g.x+g.w<=width+1,JSON.stringify(g));assert.ok(g.tagW<=g.tagClient+1,JSON.stringify(g));}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await page.screenshot({path:"backpack-"+width+"-"+theme+".png",fullPage:true});
  for(const g of geometry){
   const b=page.locator('[data-object="'+g.id+'"]');await b.focus();await page.keyboard.press("Enter");
   assert.equal(await page.locator("[data-open-object]").textContent(),g.id);
   await page.locator(".page-back").click();
   await page.waitForFunction(id=>document.activeElement?.getAttribute("data-object")===id,g.id);
  }
  assert.deepEqual(errors,[]);await context.close();console.log("Backpack viewport, labels and keyboard verified",width,theme,JSON.stringify(geometry));
 }
}finally{await browser.close();}
