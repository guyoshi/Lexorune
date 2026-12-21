import type {RoutePhase} from "./locale-route.ts";
import {chartEdges,isOpen} from "./archipelago.ts";
export type WorldPoint={x:number;y:number};
export type WorldBox={x0:number;y0:number;x1:number;y1:number};
// Mundo 1 — Arquipélago das Primeiras Palavras. Coordenadas em pixels da imagem original.
export const worldMap=Object.freeze({id:"island",width:1672,height:941,src:"/worlds/01-island/map/map.webp",minZoom:.3,maxZoom:1.6,focusMin:.55,focusMax:1.25,reveal:175});
// Interactive nodes retain their full touch targets; whole-map overview remains available.
export const minimumInteractiveMapZoom=.42;
export const islandGameHall=Object.freeze({x:710,y:730});
export const worldLandmarks:Readonly<Record<string,WorldPoint>>=Object.freeze({
 "island.greet":{x:407,y:680},"island.courtesy":{x:155,y:595},
 "island.name":{x:380,y:515},"island.identify":{x:595,y:620},
 "island.repair":{x:550,y:465},"island.have":{x:755,y:530},
 "island.state":{x:650,y:330},"island.need":{x:935,y:640},
 "island.location":{x:1120,y:200},"island.help":{x:1455,y:265},
 "island.book":{x:1135,y:490},"island.boss":{x:1465,y:600}
});
export const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function worldPoint(p:RoutePhase):WorldPoint{return worldLandmarks[p.id]??{x:worldMap.width/2,y:worldMap.height/2};}
const dist=(a:WorldPoint,b:WorldPoint)=>Math.hypot(a.x-b.x,a.y-b.y);
// Arestas do grafo sem ligações transversais longas: só desenho, nunca altera a liberação.
export function visualEdges(route:readonly RoutePhase[],visible:readonly RoutePhase[]){
 const all=chartEdges(route,visible);
 return all.filter(e=>{const same=all.filter(o=>o.to.id===e.to.id);if(same.length<2)return true;const shortest=Math.min(...same.map(o=>dist(worldPoint(o.from),worldPoint(o.to))));return dist(worldPoint(e.from),worldPoint(e.to))<=shortest*1.8;});
}
// Caixa da fase atual + vizinhas ligadas (antes e depois) que já aparecem.
export function focusBox(current:RoutePhase|undefined,visible:readonly RoutePhase[],edges:readonly {from:RoutePhase;to:RoutePhase}[],pad=150):WorldBox{
 if(!current)return {x0:0,y0:0,x1:worldMap.width,y1:worldMap.height};
 const ids=new Set([current.id]);for(const e of edges){if(e.from.id===current.id)ids.add(e.to.id);if(e.to.id===current.id)ids.add(e.from.id);}
 const pts=visible.filter(p=>ids.has(p.id)).map(worldPoint);
 return {x0:Math.min(...pts.map(p=>p.x))-pad,y0:Math.min(...pts.map(p=>p.y))-pad,x1:Math.max(...pts.map(p=>p.x))+pad,y1:Math.max(...pts.map(p=>p.y))+pad};
}
export const boxCenter=(b:WorldBox):WorldPoint=>({x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2});
export const fitZoom=(vw:number,vh:number)=>Math.min(vw/worldMap.width,vh/worldMap.height);
export function focusZoom(box:WorldBox,vw:number,vh:number){
 const fit=Math.min(vw/Math.max(1,box.x1-box.x0),vh/Math.max(1,box.y1-box.y0));
 return clamp(fit,Math.max(worldMap.focusMin,fitZoom(vw,vh)),worldMap.focusMax);
}
// Local map camera only. 76% of the former focus scale gives a wider view
// without changing the full-world fit mode or atlas. Keep a minimum visual scale
// and never zoom out beyond the whole-map fit when a large viewport can show it.
export const LOCAL_MAP_FOCUS_FACTOR=.76;
export function defaultLocalMapZoom(vw:number,vh:number){
 return Math.max(fitZoom(vw,vh),focusZoom({x0:0,y0:0,x1:700,y1:520},vw,vh)*LOCAL_MAP_FOCUS_FACTOR);
}
// Visão geral do mapa local (Gui, 20/12/2026): afasta até a ilha inteira caber no
// visor, como um mapa de parede — fases viram pontos, caminhos abertos viram linhas.
// Nesse modo o palco é inerte (não seleciona fase); só o botão do mapa devolve o foco.
export const NODE_SIZE=48,OVERVIEW_NODE_SHARE=.6;
function closestLandmarks(){
 const pts=Object.values(worldLandmarks);let min=Infinity;
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)min=Math.min(min,Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y));
 return min;
}
export const CLOSEST_LANDMARKS=closestLandmarks();
export function overviewZoom(vw:number,vh:number){
 return fitZoom(vw,vh);
}
// Na visão geral o nó encolhe para ponto: diâmetro nunca passa de 60% da distância
// do par de marcos mais próximo, para as fases continuarem separadas mesmo no celular.
export function overviewNodeScale(vw:number,vh:number){
 return clamp(CLOSEST_LANDMARKS*overviewZoom(vw,vh)*OVERVIEW_NODE_SHARE/NODE_SIZE,.25,1);
}
export function cameraScroll(c:WorldPoint,zoom:number,vw:number,vh:number){
 return {left:clamp(c.x*zoom-vw/2,0,Math.max(0,worldMap.width*zoom-vw)),top:clamp(c.y*zoom-vh/2,0,Math.max(0,worldMap.height*zoom-vh))};
}
export function zoomStep(zoom:number,dir:1|-1,vw:number,vh:number){return clamp(zoom*(dir>0?1.3:1/1.3),Math.min(worldMap.minZoom,fitZoom(vw,vh)),worldMap.maxZoom);}
export {isOpen};
