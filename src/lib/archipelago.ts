import type {RoutePhase} from "./locale-route.ts";
export type ChartPoint={x:number;y:number};
export const chartHeight=400;
// Immutable landmark coordinates by phase ID. Display order is a label, not a coordinate.
export const islandLandmarks:Readonly<Record<string,ChartPoint>>=Object.freeze({
 "island.greet":{x:140,y:252},"island.courtesy":{x:320,y:202},
 "island.name":{x:548,y:112},"island.identify":{x:548,y:292},
 "island.repair":{x:760,y:124},"island.have":{x:760,y:290},
 "island.state":{x:970,y:110},"island.need":{x:970,y:280},
 "island.location":{x:1180,y:252},"island.help":{x:1400,y:126},
 "island.book":{x:1400,y:286},"island.boss":{x:1650,y:192}
});
export const isOpen=(p:RoutePhase)=>p.state==="approved"||p.state==="available";
export function chartPoint(p:RoutePhase):ChartPoint{return islandLandmarks[p.id]??{x:1940+p.order*170,y:190+(p.order%2?70:-65)};}
export function revealedChart(route:readonly RoutePhase[]){
 const approved=new Set(route.filter(p=>p.state==="approved").map(p=>p.id));
 const open=route.filter(isOpen),frontier=open.length?open:route.slice(0,1);
 const visible=new Set(frontier.map(p=>p.id));
 for(const p of route)if(frontier.some(f=>p.id!==f.id&&p.groups.some(g=>g.includes(f.id))&&p.groups.every(g=>g.some(id=>id===f.id||approved.has(id)))))visible.add(p.id);
 // Fill numbering gaps up to the highest open phase, not later locked forks. This is purely
 // presentation: a locked phase stays locked and its prerequisites are unchanged.
 const lastVisible=Math.max(0,...frontier.map(p=>p.order));
 for(const p of route)if(p.state==="locked"&&p.order<=lastVisible)visible.add(p.id);
 return route.filter(p=>visible.has(p.id));
}
export function chartFocus(route:readonly RoutePhase[],id?:string){return route.find(p=>p.id===id&&isOpen(p))??route.find(p=>p.state==="available")??route.filter(p=>p.state==="approved").at(-1)??route[0];}
export function nextChartFocus(route:readonly RoutePhase[],from:string){
 const source=route.find(p=>p.id===from);
 if(source?.state!=="approved")return chartFocus(route,from);
 const eligible=route.filter(p=>p.state==="available");
 return eligible.find(p=>p.groups.some(g=>g.includes(from)))??eligible[0]??source;
}
export function chartWidth(phases:readonly RoutePhase[]){return Math.max(520,...phases.map(p=>chartPoint(p).x+220));}
export function cameraOffset(x:number,viewport:number,width:number){return Math.max(0,Math.min(Math.max(0,width-viewport),x-viewport*(viewport<480?.12:.34)));}
// Suppress only redundant mandatory ancestor links in the drawing; never change authorisation.
export function chartEdges(route:readonly RoutePhase[],visible:readonly RoutePhase[]){
 const map=new Map(route.map(p=>[p.id,p])),ids=new Set(visible.map(p=>p.id));
 function requires(id:string,ancestor:string):boolean{const p=map.get(id);return !!p&&p.groups.some(g=>g.every(pre=>pre===ancestor||requires(pre,ancestor)));}
 const edges:{from:RoutePhase;to:RoutePhase;alternative:boolean}[]=[];
 for(const p of visible){
  const mandatory=p.groups.filter(g=>g.length===1).map(g=>g[0]);
  for(const g of p.groups)for(const id of g){const from=map.get(id);if(!from||!ids.has(id))continue;
   if(g.length===1&&mandatory.some(other=>other!==id&&requires(other,id)))continue;
   if(!edges.some(e=>e.from.id===id&&e.to.id===p.id))edges.push({from,to:p,alternative:g.length>1});
  }
 }
 return edges;
}

// Reconstruct only a visual snapshot before a newly approved stage. The server route remains authoritative.
export function chartBeforeApproval(route:readonly RoutePhase[],id:string):RoutePhase[]{
 if(!route.some(p=>p.id===id&&p.state==="approved"))return [...route];
 const previous=new Set(route.filter(p=>p.state==="approved"&&p.id!==id).map(p=>p.id));
 return route.map(p=>p.id===id?{...p,state:"available"}:p.state==="available"&&p.groups.some(g=>!g.some(pre=>previous.has(pre)))?{...p,state:"locked"}:p);
}
