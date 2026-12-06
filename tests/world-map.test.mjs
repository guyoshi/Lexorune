import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {worldMap,worldLandmarks,worldPoint,visualEdges,focusBox,focusZoom,fitZoom,cameraScroll,zoomStep} from "../src/lib/world-map.ts";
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
