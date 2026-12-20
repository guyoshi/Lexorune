import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {worldMap,worldLandmarks,worldPoint,visualEdges,focusBox,focusZoom,defaultLocalMapZoom,LOCAL_MAP_FOCUS_FACTOR,fitZoom,overviewZoom,OVERVIEW_MIN_ZOOM,NODE_SIZE,SELECTED_NODE_SCALE,cameraScroll,zoomStep} from "../src/lib/world-map.ts";
import {revealedChart} from "../src/lib/archipelago.ts";
const data=JSON.parse(readFileSync(new URL("../curriculum/v1/island-locale-routes.json",import.meta.url),"utf8"));
function route(locale,approved=[]){return data.routes[locale].map(p=>({id:p.phase_id,order:p.display_order,groups:p.requirement_groups,state:approved.includes(p.phase_id)?"approved":p.requirement_groups.every(g=>g.some(id=>approved.includes(id)))?"available":"locked"}));}
const ids=Object.keys(worldLandmarks);
test("mundo 1: toda fase da rota tem marco dentro da imagem e sem sobreposição",()=>{
 for(const locale of Object.keys(data.routes))for(const p of route(locale))assert.ok(worldLandmarks[p.id],p.id);
 for(const id of ids){const p=worldLandmarks[id];assert.ok(p.x>40&&p.x<worldMap.width-40&&p.y>40&&p.y<worldMap.height-40,id);}
 for(const a of ids)for(const b of ids)if(a<b)assert.ok(Math.hypot(worldLandmarks[a].x-worldLandmarks[b].x,worldLandmarks[a].y-worldLandmarks[b].y)>=140,a+b);
});
test("caminhos visuais curtos e nunca isolam uma fase visível",()=>{
 for(const locale of Object.keys(data.routes))for(const done of [[],["island.greet"],["island.greet","island.courtesy"],["island.greet","island.courtesy","island.name","island.identify","island.repair","island.have"]]){
  const r=route(locale,done),v=revealedChart(r),e=visualEdges(r,v);
  for(const x of e)assert.ok(Math.hypot(...[worldPoint(x.from),worldPoint(x.to)].reduce((a,b)=>[a.x-b.x,a.y-b.y]))<=720);
  for(const p of v.slice(1))assert.ok(e.some(x=>x.to.id===p.id||x.from.id===p.id),p.id);
 }
});
test("câmera enquadra a fase atual e os vizinhos e respeita os limites",()=>{
 const r=route("en-GB",["island.greet"]),v=revealedChart(r),e=visualEdges(r,v),cur=v.find(p=>p.id==="island.courtesy"),b=focusBox(cur,v,e);
 for(const id of ["island.courtesy","island.greet"]){const p=worldLandmarks[id];assert.ok(p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1);}
 const z=focusZoom(b,390,520);assert.ok(z>=worldMap.focusMin-1e-9&&z<=worldMap.focusMax);
 const s=cameraScroll({x:0,y:0},1,390,520);assert.deepEqual(s,{left:0,top:0});
 const m=cameraScroll({x:9999,y:9999},1,390,520);assert.equal(m.left,worldMap.width-390);assert.equal(m.top,worldMap.height-520);
 assert.ok(fitZoom(390,520)<z||z===worldMap.focusMin);
 assert.ok(zoomStep(1,1,390,520)>1&&zoomStep(1,-1,390,520)<1&&zoomStep(10,1,390,520)<=worldMap.maxZoom);
});

test("default local focus is wider than before and keeps the selected route visible on representative viewports",()=>{
 assert.equal(LOCAL_MAP_FOCUS_FACTOR,.76);
 for(const [w,h] of [[360,420],[390,520],[768,560],[1135,800],[1600,900]]){
  const former=focusZoom({x0:0,y0:0,x1:700,y1:520},w,h),z=defaultLocalMapZoom(w,h);
  assert.ok(Math.abs(z-Math.max(fitZoom(w,h),former*.76))<1e-9);
  assert.ok(z>=fitZoom(w,h));
  for(const locale of Object.keys(data.routes)){
   const r=route(locale),v=revealedChart(r),current=v[0],b=focusBox(current,v,visualEdges(r,v)),center={x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2},s=cameraScroll(center,z,w,h),point=worldPoint(current);
   // Flex auto margins centre the map on axes smaller than the viewport.
   const x=point.x*z-s.left+Math.max(0,(w-worldMap.width*z)/2),y=point.y*z-s.top+Math.max(0,(h-worldMap.height*z)/2);
   assert.ok(x>=0&&x<=w&&y>=0&&y<=h,locale+" "+w+"x"+h);
  }
 }
});
test("local landscape remains clear while progression and secret markers stay gated",()=>{
 const src=readFileSync(new URL("../src/ArchipelagoMap.tsx",import.meta.url),"utf8"),css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");
 assert.match(src,/mode.kind==="all"\?overviewZoom\(size.w,size.h\):defaultLocalMapZoom\(size.w,size.h\)/);
 assert.doesNotMatch(src,/world-fog|fogId|feGaussianBlur/);
 assert.doesNotMatch(css,/\.world-fog\b/);
 assert.match(src,/visible.map\(p=>/);
 assert.match(src,/disabled=\{!open\|\|opening\}/);
 assert.match(src,/revealedExtras.includes\(s.id\)\|\|visitedExtras.includes\(s.id\)/);
 assert.match(src,/L\("Luz cintilante","Shimmering light"\)/);
});
test("ver tudo nunca afasta além da escala legível e escolher uma fase volta ao foco",()=>{
 // O mapa inteiro cabe quando isso ainda mantém os nós separados; no celular a câmera para no piso legível.
 assert.equal(overviewZoom(753,649),fitZoom(753,649));
 for(const [w,h] of [[390,591],[360,384],[320,300]])assert.equal(overviewZoom(w,h),OVERVIEW_MIN_ZOOM);
 assert.ok(OVERVIEW_MIN_ZOOM>fitZoom(390,591)&&OVERVIEW_MIN_ZOOM<defaultLocalMapZoom(390,591));
 // No piso, os nós de 48 px e o anel de seleção (1,14) nunca se sobrepõem no par de marcos mais próximo.
 for(const a of ids)for(const b of ids)if(a<b){
  const d=Math.hypot(worldLandmarks[a].x-worldLandmarks[b].x,worldLandmarks[a].y-worldLandmarks[b].y);
  assert.ok(d*OVERVIEW_MIN_ZOOM>=NODE_SIZE/2+NODE_SIZE*SELECTED_NODE_SCALE/2,a+" "+b);
 }
 const src=readFileSync(new URL("../src/ArchipelagoMap.tsx",import.meta.url),"utf8"),css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");
 // Escolher qualquer fase na visão geral (inclusive a atual) seleciona e devolve a câmera de foco.
 assert.match(src,/onClick=\{\(\)=>select\(p\.id\)\}/);
 assert.match(src,/function select\(id:string\)\{if\(mode\.kind==="all"\)\{setMode\(\{kind:"focus"\}\);setPinch\(1\);\}onSelect\(id\);\}/);
 assert.match(src,/className=\{"world-viewport"\+\(mode\.kind==="all"\?" overview":""\)\}/);
 assert.match(css,/\.world-viewport\.overview\{overflow:auto;touch-action:pan-x pan-y\}/);
 // Área de toque redonda: os cantos transparentes do medalhão não roubam o toque do vizinho.
 assert.match(css,/\.map-medallion\{[^}]*border-radius:50%\}/);
 assert.match(css,/\.map-medallion>img\{[^}]*border-radius:50%/);
});
