import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {chartPoint,chartWidth,chartFocus,nextChartFocus,revealedChart,chartEdges,cameraOffset,chartBeforeApproval} from "../src/lib/archipelago.ts";
const data=JSON.parse(readFileSync(new URL("../curriculum/v1/island-locale-routes.json",import.meta.url),"utf8"));
function route(locale,approved=[]){return data.routes[locale].map(p=>({id:p.phase_id,order:p.display_order,groups:p.requirement_groups,state:approved.includes(p.phase_id)?"approved":p.requirement_groups.every(g=>g.some(id=>approved.includes(id)))?"available":"locked"}));}
for(const locale of Object.keys(data.routes))test(locale+" stable positions, frontier, forks and revisiting",()=>{
 const a=route(locale),b=route(locale,["island.greet"]),c=route(locale,["island.greet","island.courtesy"]);
 assert.deepEqual(revealedChart(a).map(p=>p.id),["island.greet","island.courtesy"]);
 assert.deepEqual(revealedChart(b).map(p=>p.id),["island.greet","island.courtesy","island.name","island.identify"]);
 assert.equal(chartFocus(c,"island.greet").id,"island.greet");
 assert.equal(nextChartFocus(b,"island.greet").id,"island.courtesy");
 assert.equal(nextChartFocus(c,"island.courtesy").id,"island.name");
 assert.equal(chartFocus(c,"island.boss").id,"island.name");
 assert.deepEqual(a.map(chartPoint),c.map(chartPoint));
 assert.ok(revealedChart(c).some(p=>p.id==="island.repair"&&p.state==="locked"));
 assert.ok(!revealedChart(c).some(p=>p.id==="island.boss"));
 assert.ok(chartWidth(revealedChart(c))>chartWidth(revealedChart(a)));
 assert.ok(chartEdges(c,revealedChart(c)).some(e=>e.from.id==="island.courtesy"&&e.to.id==="island.identify"));
 assert.ok(!chartEdges(c,revealedChart(c)).some(e=>e.from.id==="island.greet"&&e.to.id==="island.name"));
});
test("camera clamps at edges and follows forward/back without moving landmarks",()=>{assert.equal(cameraOffset(140,520,520),0);assert.ok(cameraOffset(760,320,1000)>cameraOffset(320,320,1000));assert.equal(cameraOffset(1650,320,1700),1380);});
test("all six feedback pairs meet WCAG AA minimum; child text inherits card colour",()=>{
 const css=readFileSync(new URL("../src/adaptive-feedback.css",import.meta.url),"utf8");
 const luminance=hex=>{const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
 for(const k of ["correct","incorrect","note"]){const fg=[...css.matchAll(new RegExp("--feedback-"+k+"-fg:#([0-9a-f]{6})","g"))],bg=[...css.matchAll(new RegExp("--feedback-"+k+"-bg:#([0-9a-f]{6})","g"))];assert.equal(fg.length,3);for(let i=0;i<fg.length;i++){const a=luminance(fg[i][1]),b=luminance(bg[i][1]);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,k+" "+i);}}
 assert.match(css,/\.adaptive-feedback :is\(p,small,span,strong,li,\.hint\)\{color:inherit;opacity:1\}/);
});

test("new approval reveals the two locked fork nodes before they open without changing real access",()=>{const r=route("en-GB",["island.greet","island.courtesy"]),before=chartBeforeApproval(r,"island.courtesy");assert.equal(before.find(p=>p.id==="island.name").state,"locked");assert.equal(before.find(p=>p.id==="island.identify").state,"locked");assert.equal(r.find(p=>p.id==="island.name").state,"available");assert.equal(r.find(p=>p.id==="island.identify").state,"available");assert.ok(!revealedChart(before).some(p=>p.id==="island.repair"));assert.ok(revealedChart(r).some(p=>p.id==="island.repair"));});
