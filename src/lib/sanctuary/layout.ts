// Spatial data contract shared with Work. Coordinates are source pixels, not viewport pixels.
export const layoutUrl="/lexovila/map/layout.json";
export type Point={x:number;y:number};
export type Atlas={columns:number;rows:number;cellWidth:number;cellHeight:number;drawWidth:number;drawHeight:number};
type Footprint={type:"circle";dx:number;dy:number;r:number}|{type:"rect";dx:number;dy:number;w:number;h:number};
export type MapObject=Point&{id:string;kind:"house"|"nature";variant:number;footprint?:Footprint;door?:Point;resident?:string;mirror?:boolean;sideBench?:boolean;accent?:string};
export type VillageResident={id:string;home:string;sprite:string};
export type VillageLayout={version:1;coordinateSystem:"source-pixels";size:{width:number;height:number};assets:Record<"ground"|"buildings"|"nature"|"rabbit"|"benchSide",string>&{dog?:string};atlas:Record<"buildings"|"nature"|"rabbit"|"resident",Atlas>&{dog?:Atlas};walkablePolygon:[number,number][];waterHoles:(Point&{rx:number;ry:number})[];spawn:Point;objects:MapObject[];residents:VillageResident[]};
const positive=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n)&&n>0;
const finite=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n);
const point=(p:any)=>p&&finite(p.x)&&finite(p.y);
export function assetPath(path:unknown):string|null{
 if(typeof path!=="string"||!/^\.{1,2}\/[a-z0-9/_-]+\.(?:webp|svg)$/i.test(path))return null;
 const resolved=new URL(path,"https://local.invalid"+layoutUrl);
 return resolved.origin==="https://local.invalid"&&resolved.pathname.startsWith("/lexovila/")?resolved.pathname:null;
}
export function parseLayout(raw:unknown):VillageLayout|null{
 if(!raw||typeof raw!=="object")return null;
 const l=raw as VillageLayout;
 if(l.version!==1||l.coordinateSystem!=="source-pixels"||!l.size||!positive(l.size.width)||!positive(l.size.height)||l.size.width>8192||l.size.height>8192||!point(l.spawn))return null;
 if(!l.assets||!["ground","buildings","nature","rabbit","benchSide"].every(k=>assetPath(l.assets[k as keyof VillageLayout["assets"]])))return null;
 if(!l.atlas||!["buildings","nature","rabbit","resident"].every(k=>{const a=l.atlas[k as keyof VillageLayout["atlas"]];return a&&[a.columns,a.rows,a.cellWidth,a.cellHeight,a.drawWidth,a.drawHeight].every(positive)&&Number.isInteger(a.columns)&&Number.isInteger(a.rows)&&a.columns*a.rows<=100;}))return null;
 if(l.atlas.rabbit.columns<3||l.atlas.rabbit.rows<4)return null;
 if(l.atlas.resident.columns!==3||l.atlas.resident.rows!==4)return null;
 if(l.assets.dog||l.atlas.dog){const a=l.atlas.dog;if(!l.assets.dog||!assetPath(l.assets.dog)||!a||![a.columns,a.rows,a.cellWidth,a.cellHeight,a.drawWidth,a.drawHeight].every(positive)||!Number.isInteger(a.columns)||!Number.isInteger(a.rows)||a.columns!==3||a.rows!==4)return null;}
 if(!Array.isArray(l.walkablePolygon)||l.walkablePolygon.length<3||l.walkablePolygon.some(p=>!Array.isArray(p)||p.length!==2||!p.every(finite)))return null;
 if(!Array.isArray(l.waterHoles)||l.waterHoles.some(h=>!point(h)||!positive(h.rx)||!positive(h.ry)))return null;
 if(!Array.isArray(l.objects)||l.objects.length>2000||new Set(l.objects.map(o=>o?.id)).size!==l.objects.length)return null;
 for(const o of l.objects){if(!point(o)||typeof o.id!=="string"||!["house","nature"].includes(o.kind)||!Number.isInteger(o.variant)||o.variant<0)return null;const a=l.atlas[o.kind==="house"?"buildings":"nature"];if(o.variant>=a.columns*a.rows)return null;const f=o.footprint;if(f&&(!finite(f.dx)||!finite(f.dy)||(f.type==="circle"?!positive(f.r):f.type==="rect"?!(positive(f.w)&&positive(f.h)):true)))return null;if(o.door&&!point(o.door))return null;if(o.mirror!==undefined&&typeof o.mirror!=="boolean")return null;if(o.sideBench&&!(o.kind==="nature"&&o.variant===5))return null;if(o.accent&&!/^#[0-9a-f]{6}$/i.test(o.accent))return null;}
 if(!Array.isArray(l.residents)||l.residents.length!==15||new Set(l.residents.map(r=>r.id)).size!==15||new Set(l.residents.map(r=>r.home)).size!==15)return null;
 const homes=new Map(l.objects.filter(o=>o.kind==="house").map(o=>[o.id,o]));
 if(homes.size!==16||l.residents.some(r=>!r||!r.id||homes.get(r.home)?.resident!==r.id||assetPath(r.sprite)!==`/lexovila/npc/${r.id}.${r.id==='rabbit'?'webp':'svg'}`))return null;
 return canStand(l,l.spawn)?l:null;
}
export function insidePolygon(x:number,y:number,poly:readonly [number,number][]):boolean{
 let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;
}
export function canStand(l:VillageLayout,p:Point,r=11):boolean{
 if(![[-r,0],[r,0],[0,-r],[0,r]].every(([dx,dy])=>insidePolygon(p.x+dx,p.y+dy,l.walkablePolygon)))return false;
 if(l.waterHoles.some(h=>((p.x-h.x)/(h.rx+r))**2+((p.y-h.y)/(h.ry+r))**2<1))return false;
 return !l.objects.some(o=>{const f=o.footprint;if(!f)return false;return f.type==="circle"?Math.hypot(p.x-o.x-f.dx,p.y-o.y-f.dy)<f.r+r:p.x+r>o.x+f.dx&&p.x-r<o.x+f.dx+f.w&&p.y+r>o.y+f.dy&&p.y-r<o.y+f.dy+f.h;});
}
export function clampCamera(center:Point,map:{width:number;height:number},viewport:{width:number;height:number},zoom:number):Point{
 const axis=(v:number,extent:number,view:number)=>view>=extent?extent/2:Math.min(extent-view/2,Math.max(view/2,v));
 return {x:axis(center.x,map.width,viewport.width/zoom),y:axis(center.y,map.height,viewport.height/zoom)};
}
export function cameraZoom(map:{width:number;height:number},viewport:{width:number;height:number}){return Math.max(.85,Math.min(1.6,Math.max(viewport.width/map.width,viewport.height/map.height)));}
export function spriteStyle(a:Atlas,variant:number,src:string){return {width:a.drawWidth,height:a.drawHeight,backgroundImage:'url("'+src+'")',backgroundSize:(a.columns*a.drawWidth)+"px "+(a.rows*a.drawHeight)+"px",backgroundPosition:(-(variant%a.columns)*a.drawWidth)+"px "+(-Math.floor(variant/a.columns)*a.drawHeight)+"px"};}
// Candidate ambient walking circuit; use collision geometry, never sprite bounding boxes.
export function patrolRoute(l:VillageLayout):Point[]{
 const a=l.spawn,points=[a,{x:a.x+42,y:a.y},{x:a.x+42,y:a.y+48},{x:a.x,y:a.y+48},a];
 const safe=(p:Point,q:Point)=>{const count=Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/4);for(let i=0;i<=count;i++){const t=count?i/count:0;if(!canStand(l,{x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t}))return false;}return true;};
 return points.every((p,i)=>!i||safe(points[i-1],p))?points:[a];
}
export function residentRoute(l:VillageLayout,resident:VillageResident):Point[]{
 const home=l.objects.find(o=>o.id===resident.home);if(!home)return [l.spawn];
 for(const dy of [34,48,62,76,90,-42])for(const dx of [0,-28,28,-52,52,-76,76])for(const sign of [1,-1])for(const span of [22,12]){
  const start={x:home.x+dx,y:home.y+dy};
  const points=[start,{x:start.x+sign*span,y:start.y},{x:start.x+sign*span,y:start.y+12},{x:start.x,y:start.y+12},start];
  if(points.every((p,i)=>{const a=points[Math.max(0,i-1)],n=Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/3);return Array.from({length:n+1},(_,j)=>j/n||0).every(t=>canStand(l,{x:a.x+(p.x-a.x)*t,y:a.y+(p.y-a.y)*t}));}))return points;
 }
 return [l.spawn];
}
export function patrolPosition(route:readonly Point[],seconds:number):Point&{frame:number;moving:boolean}{
 const start=route[0]??{x:0,y:0};
 if(route.length<2)return {...start,frame:0,moving:false};
 const distances=route.slice(1).map((p,i)=>Math.hypot(p.x-route[i].x,p.y-route[i].y)),total=distances.reduce((a,b)=>a+b,0);
 if(!total)return {...start,frame:0,moving:false};
 let distance=(Math.max(0,seconds)*28)%total;
 for(let i=0;i<distances.length;i++){const len=distances[i];if(distance<=len&&len){const a=route[i],b=route[i+1],t=distance/len,dx=b.x-a.x,dy=b.y-a.y,row=Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?0:1);return {x:a.x+dx*t,y:a.y+dy*t,frame:row*3+1+Math.floor(seconds*5)%2,moving:true};}distance-=len;}
 return {...start,frame:0,moving:false};
}

