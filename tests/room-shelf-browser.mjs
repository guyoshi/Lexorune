import assert from "node:assert/strict";
import {chromium} from "playwright";
const origin="http://127.0.0.1:5173";
for(let i=0;i<40;i++){try{if((await fetch(origin+"/tests/room-shelf-preview.html")).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 for(const width of [360,412,1366]){
  const context=await browser.newContext({viewport:{width,height:width>600?768:850},locale:"en-GB",isMobile:width<600,hasTouch:width<600,reducedMotion:"reduce"});
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  for(const kind of ["library","cinema","games"]){
   await page.goto(origin+"/tests/room-shelf-preview.html?kind="+kind+(kind==="cinema"?"&variant=en-US":""));
   const shelves=page.locator(".room-shelf");await shelves.first().waitFor();
   const tiles=page.locator(".room-shelf-rail>.room-item");
   await tiles.first().waitFor();
   const geometry=await tiles.evaluateAll(els=>els.map(el=>{const rail=el.closest(".room-shelf-rail"),r=rail.getBoundingClientRect(),t=el.getBoundingClientRect(),art=el.querySelector(".room-screen-art");const a=art?.getBoundingClientRect();return {width:t.width,rail:rail.clientWidth,ratio:a?a.width/a.height:null,inner:el.clientWidth,content:el.scrollWidth};}));
   for(const g of geometry){assert.ok(g.width<=g.rail+2,JSON.stringify(g));assert.ok(g.content<=g.inner+2,JSON.stringify(g));if(g.ratio!==null)assert.ok(Math.abs(g.ratio-16/9)<.04,JSON.stringify(g));if(width<=600&&kind!=="library")assert.ok(g.width>=g.rail-22,JSON.stringify(g));}
   if(kind==="library"){
    const covers=page.locator(".shelf-book-front");assert.equal(await covers.count(),2);for(const cover of await covers.all()){const image=cover.locator("img");if(await image.count())await image.evaluate(i=>i.decode());const g=await cover.evaluate(el=>{const r=el.closest(".room-shelf-rail"),i=el.querySelector("img"),a=i?.getBoundingClientRect();return {base:el.getBoundingClientRect().bottom,shelf:r.getBoundingClientRect().bottom-parseFloat(getComputedStyle(r).borderBottomWidth),ratio:a?a.width/a.height:null,native:i?i.naturalWidth/i.naturalHeight:null};});assert.ok(Math.abs(g.base-g.shelf)<3,JSON.stringify(g));
    if(await image.count()){const i=await image.evaluate(i=>({ratio:i.getBoundingClientRect().width/i.getBoundingClientRect().height,native:i.naturalWidth/i.naturalHeight}));assert.ok(Math.abs(i.ratio-i.native)<.03,JSON.stringify(i));}else assert.ok(await cover.locator(".room-item-symbol").count());}
   }
   if(kind==="games"){
    assert.equal(await tiles.count(),3); // one card per game family: levels live inside the game screen
    assert.equal(await tiles.filter({hasText:"Enchanted Doors"}).count(),1);assert.ok(await page.locator(".market-tile-cast i").count()>=2);
    if(width<600){const nav=page.locator(".shelf-games .room-shelf-nav");await nav.getByRole("button",{name:"Next"}).click();await page.waitForFunction(()=>document.querySelector(".shelf-games .room-shelf-rail").scrollLeft>30);await nav.getByRole("button",{name:"Previous"}).click();await page.waitForFunction(()=>document.querySelector(".shelf-games .room-shelf-rail").scrollLeft<4);}
   }
   if(kind==="cinema"){
    await page.locator(".shelf-cinema .room-screen-art img").first().waitFor({state:"attached"}).catch(()=>{});
    await page.locator(".shelf-cinema .room-screen-art").last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const images=await page.locator(".external-screen-art").evaluateAll(els=>els.map(el=>({loaded:!!el.querySelector("img")?.naturalWidth,fallback:!!el.querySelector(".screen-art-fallback")})));
    console.log("external thumbnails",width,JSON.stringify(images));assert.equal(images.length,2); // EN-US has two eligible external screenings; EN-GB has none.
    await page.locator(".room-interior").evaluate(el=>el.scrollTop=0);
   }
   await page.screenshot({path:"rooms-"+width+"-"+kind+".png",fullPage:true});
   console.log("layout verified",width,kind,JSON.stringify(geometry));
  }
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close();}
