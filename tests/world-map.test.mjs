import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {worldMap,worldLandmarks,islandGameHall,minimumInteractiveMapZoom,worldPoint,visualEdges,focusBox,focusZoom,defaultLocalMapZoom,LOCAL_MAP_FOCUS_FACTOR,fitZoom,overviewZoom,overviewNodeScale,OVERVIEW_NODE_SHARE,NODE_SIZE,CLOSEST_LANDMARKS,cameraScroll,zoomStep} from "../src/lib/world-map.ts";
import {revealedChart,chartEdges} from "../src/lib/archipelago.ts";
import {extraStages} from "../src/lib/expression-extras.ts";
import {islandPhoneticSlot} from "../src/lib/phonetic-discovery.ts";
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
 assert.match(src,/Math\.max\(minimumInteractiveMapZoom,defaultLocalMapZoom\(size\.w,size\.h\)\*pinch\)/);
 assert.doesNotMatch(src,/world-fog|fogId|feGaussianBlur/);
 assert.doesNotMatch(css,/\.world-fog\b/);
 assert.match(src,/visible.map\(p=>/);
 assert.match(src,/onClick=\{\(\)=>open\?onSelect\(p.id\):onPeek\?\.\(p.id\)\}/);
 assert.match(src,/revealedExtras.includes\(s.id\)\|\|visitedExtras.includes\(s.id\)/);
 assert.match(src,/L\("Luz cintilante","Shimmering light"\)/);
 assert.doesNotMatch(src,/className=\{freshExtra===s.id\?"extra-reveal-path"/);
 assert.doesNotMatch(src,/gamesEligible&&<path/);
});
test("ver tudo afasta até a ilha inteira com fases como pontos inertes e o botão devolve o foco",()=>{
 // Visão geral é o fit exato da arte: o mapa inteiro aparece em qualquer visor.
 for(const [w,h] of [[320,300],[360,384],[390,591],[753,649],[1280,800],[1600,900]])assert.equal(overviewZoom(w,h),fitZoom(w,h));
 // As fases encolhem para pontos: o nó nunca passa de 60% da distância do par de marcos mais próximo.
 for(const [w,h] of [[320,300],[390,591],[753,649],[1280,800]]){
  const s=overviewNodeScale(w,h),separation=CLOSEST_LANDMARKS*fitZoom(w,h);
  assert.ok(s>=.25&&s<=1,w+"x"+h);
  assert.ok(NODE_SIZE*s<=separation*OVERVIEW_NODE_SHARE+1e-9,w+"x"+h);
 }
 assert.equal(overviewNodeScale(1280,800),1);
 assert.ok(overviewNodeScale(390,591)<.5&&overviewNodeScale(753,649)<1);
 const src=readFileSync(new URL("../src/ArchipelagoMap.tsx",import.meta.url),"utf8"),css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");
 // Na visão geral o palco fica inerte (não seleciona fase); só o botão alterna de volta ao foco.
 assert.match(src,/const overview=mode\.kind==="all"/);
 assert.match(src,/inert=\{overview\|\|undefined\}/);
 assert.match(src,/"--ns":ns/);
 assert.match(src,/strokeWidth=\{11\*lineK\}/);
 assert.match(src,/onClick=\{\(\)=>open\?onSelect\(p.id\):onPeek\?\.\(p.id\)\}/);
 assert.doesNotMatch(src,/function select\(/);
 assert.match(src,/setMode\(x=>x\.kind==="all"\?\{kind:"focus"\}:\{kind:"all"\}\)/);
 assert.match(src,/className=\{"world-viewport"\+\(overview\?" overview":""\)\}/);
 assert.match(css,/\.world-viewport\.overview\{overflow:auto;touch-action:pan-x pan-y\}/);
 assert.match(css,/\.world-viewport\.overview \.world-node\{scale:var\(--ns,1\);pointer-events:none\}/);
 // Área de toque redonda: os cantos transparentes do medalhão não roubam o toque do vizinho.
 assert.match(css,/\.map-medallion\{[^}]*border-radius:50%\}/);
 assert.match(css,/\.map-medallion>img\{[^}]*border-radius:50%/);
});

test("lacunas numéricas entre fases visíveis são exibidas bloqueadas sem liberar conteúdo",()=>{
 for(const locale of Object.keys(data.routes)){
  const r=route(locale,["island.greet","island.courtesy"]), visible=revealedChart(r);
  assert.deepEqual(visible.map(p=>p.order),[1,2,3,4,5,6,7],locale);
  assert.equal(visible.find(p=>p.order===5)?.state,"locked");
  assert.ok(!visible.some(p=>p.order===8));
 }
});

// At the smallest interactive zoom, optional touch targets stay away from
// every phase, each other and every possible main-route curve.
test("Island extras clear phases, other extras and primary paths at interactive zoom",()=>{
 const optional=[...extraStages,islandPhoneticSlot].map(s=>({id:s.id,...s.position}));
 optional.push({id:"games",...islandGameHall});
 const phases=Object.entries(worldLandmarks).map(([id,p])=>({id,...p}));
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const a of optional){
  for(const b of phases)assert.ok(d(a,b)*minimumInteractiveMapZoom>=52,a.id+" near "+b.id);
  for(const b of optional)if(a.id<b.id)assert.ok(d(a,b)*minimumInteractiveMapZoom>=52,a.id+" near "+b.id);
 }
 for(const locale of Object.keys(data.routes)){
  const r=route(locale), curves=chartEdges(r,r);
  for(const e of curves){const a=worldPoint(e.from),b=worldPoint(e.to),mx=(a.x+b.x)/2,my=(a.y+b.y)/2-Math.min(60,d(a,b)*.12);
   for(let i=0;i<=200;i++){const t=i/200,p={x:(1-t)**2*a.x+2*(1-t)*t*mx+t*t*b.x,y:(1-t)**2*a.y+2*(1-t)*t*my+t*t*b.y};
    for(const o of optional)assert.ok(d(p,o)*minimumInteractiveMapZoom>=30,o.id+" near path "+e.from.id+" → "+e.to.id);
   }
  }
 }
});
