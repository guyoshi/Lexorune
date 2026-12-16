// Spatial data contract shared with Work. Coordinates are source pixels, not viewport pixels.
export const layoutUrl="/worlds/02-village/lexovila/map/layout.json";
export type Point={x:number;y:number};
export type Atlas={columns:number;rows:number;cellWidth:number;cellHeight:number;drawWidth:number;drawHeight:number};
type Footprint={type:"circle";dx:number;dy:number;r:number}|{type:"rect";dx:number;dy:number;w:number;h:number};
export type MapObject=Point&{id:string;kind:"house"|"nature";variant:number;footprint?:Footprint;door?:Point;resident?:string;mirror?:boolean;sideBench?:boolean;accent?:string;scale?:number;sprite?:string;w?:number;h?:number};
export type Blocker=Point&{id:string;type:"circle";r:number;note?:string};
export type VillageResident={id:string;home:string;sprite:string};
export type FacadeLot={id:string;kind:"establishment";rect:[number,number,number,number];door:Point;front:Point;interior:string};
export const facadeIds=["restaurant","market","cafe","post","travel","library","hotel","workshop","observatory"] as const;
// Shop facades exist in the learner's world only after the owner's milestone: `unlocked` lists released shop ids.
// `undefined` keeps the full map (Studio owner preview). `[]` hides every shop.
export function facadeLots(l:{lots?:unknown[]},unlocked?:readonly string[]):FacadeLot[]{return (l.lots??[]).filter((v):v is FacadeLot=>{if(!v||typeof v!=="object")return false;const x=v as FacadeLot;if(!(x.kind==="establishment"&&facadeIds.some(id=>x.id===`lot-${id}`)&&Array.isArray(x.rect)&&x.rect.length===4&&x.rect.every(Number.isFinite)&&point(x.door)&&point(x.front)&&typeof x.interior==="string"))return false;return unlocked===undefined||unlocked.includes(x.id.slice(4));});}
export function facadeFootprint(l:FacadeLot):[number,number,number,number]{const [x,y,w,h]=l.rect;return [x+12,y+h-38,w-24,24];}
export type VillageLayout={version:1;coordinateSystem:"source-pixels";size:{width:number;height:number};assets:Record<"ground"|"buildings"|"nature"|"rabbit"|"benchSide",string>&{dog?:string};atlas:Record<"buildings"|"nature"|"rabbit"|"resident",Atlas>&{dog?:Atlas};walkablePolygon:[number,number][];waterHoles:(Point&{rx:number;ry:number})[];spawn:Point;objects:MapObject[];residents:VillageResident[];blockers?:Blocker[];plaza?:Point&{r:number};lots?:unknown[];paths?:unknown[];zones?:unknown[];water?:{sparkles:[number,number][];fish:[number,number,number,number][]};unlocked?:readonly string[]};
const positive=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n)&&n>0;
const finite=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n);
const point=(p:any)=>p&&finite(p.x)&&finite(p.y);
export function assetPath(path:unknown):string|null{
 if(typeof path!=="string"||!/^\.{1,2}\/[a-z0-9/_-]+\.(?:webp|svg|png)$/i.test(path))return null;
 const resolved=new URL(path,"https://local.invalid"+layoutUrl);
 return resolved.origin==="https://local.invalid"&&resolved.pathname.startsWith("/worlds/02-village/lexovila/")?resolved.pathname:null;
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
 if(l.blockers!==undefined&&(!Array.isArray(l.blockers)||l.blockers.length>500||l.blockers.some(b=>!b||!point(b)||b.type!=="circle"||!positive(b.r))))return null;
 if(!Array.isArray(l.objects)||l.objects.length>2000||new Set(l.objects.map(o=>o?.id)).size!==l.objects.length)return null;
 for(const o of l.objects){if(o&&o.sprite!==undefined&&(!assetPath(o.sprite)||!positive(o.w)||!positive(o.h)))return null;if(!point(o)||typeof o.id!=="string"||!["house","nature"].includes(o.kind)||!Number.isInteger(o.variant)||o.variant<0)return null;const a=l.atlas[o.kind==="house"?"buildings":"nature"];if(o.variant>=a.columns*a.rows)return null;const f=o.footprint;if(f&&(!finite(f.dx)||!finite(f.dy)||(f.type==="circle"?!positive(f.r):f.type==="rect"?!(positive(f.w)&&positive(f.h)):true)))return null;if(o.door&&!point(o.door))return null;if(o.mirror!==undefined&&typeof o.mirror!=="boolean")return null;if(o.sideBench&&!(o.kind==="nature"&&o.variant===5))return null;if(o.scale!==undefined&&!(positive(o.scale)&&o.scale<=3))return null;if(o.accent&&!/^#[0-9a-f]{6}$/i.test(o.accent))return null;}
 if(!Array.isArray(l.residents)||l.residents.length!==15||new Set(l.residents.map(r=>r.id)).size!==15||new Set(l.residents.map(r=>r.home)).size!==15)return null;
 const homes=new Map(l.objects.filter(o=>o.kind==="house").map(o=>[o.id,o]));
 if(homes.size!==16||l.residents.some(r=>!r||!r.id||homes.get(r.home)?.resident!==r.id||![`/worlds/02-village/lexovila/npc/${r.id}.webp`,`/worlds/02-village/lexovila/npc/${r.id}.png`,`/worlds/02-village/lexovila/npc/${r.id}.svg`].includes(assetPath(r.sprite)??"")))return null;
 return canStand(l,l.spawn)?l:null;
}
export function insidePolygon(x:number,y:number,poly:readonly [number,number][]):boolean{
 let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;
}
export function canStand(l:VillageLayout,p:Point,r=11):boolean{
 if(![[-r,0],[r,0],[0,-r],[0,r]].every(([dx,dy])=>insidePolygon(p.x+dx,p.y+dy,l.walkablePolygon)))return false;
 if(l.waterHoles.some(h=>((p.x-h.x)/(h.rx+r))**2+((p.y-h.y)/(h.ry+r))**2<1))return false;
 if(l.blockers?.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<b.r+r))return false;
 if(facadeLots(l,l.unlocked).some(lot=>{const [x,y,w,h]=facadeFootprint(lot);return p.x+r>x&&p.x-r<x+w&&p.y+r>y&&p.y-r<y+h;}))return false;
 return !l.objects.some(o=>{const f=o.footprint;if(!f)return false;return f.type==="circle"?Math.hypot(p.x-o.x-f.dx,p.y-o.y-f.dy)<f.r+r:p.x+r>o.x+f.dx&&p.x-r<o.x+f.dx+f.w&&p.y+r>o.y+f.dy&&p.y-r<o.y+f.dy+f.h;});
}
export function clampCamera(center:Point,map:{width:number;height:number},viewport:{width:number;height:number},zoom:number):Point{
 const axis=(v:number,extent:number,view:number)=>view>=extent?extent/2:Math.min(extent-view/2,Math.max(view/2,v));
 return {x:axis(center.x,map.width,viewport.width/zoom),y:axis(center.y,map.height,viewport.height/zoom)};
}
export function cameraZoom(map:{width:number;height:number},viewport:{width:number;height:number}){return Math.max(.85,Math.min(1.6,Math.max(viewport.width/map.width,viewport.height/map.height)));}
export function spriteStyle(a:Atlas,variant:number,src:string,scale=1){const w=a.drawWidth*scale,h=a.drawHeight*scale;return {width:w,height:h,backgroundImage:'url("'+src+'")',backgroundSize:(a.columns*w)+"px "+(a.rows*h)+"px",backgroundPosition:(-(variant%a.columns)*w)+"px "+(-Math.floor(variant/a.columns)*h)+"px"};}
// Ambient walking: each resident wanders on a verified route around their own door.
export type Pose=Point&{frame:number;row:number;moving:boolean};
export const walkSpeed=24,dwellSeconds=1.6;
const hash=(t:string)=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
export const routePhase=(id:string)=>hash(id)%23;
function clear(l:VillageLayout,a:Point,b:Point){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/3));for(let i=0;i<=n;i++)if(!canStand(l,{x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;return true;}
export function residentRoute(l:VillageLayout,resident:VillageResident):Point[]{
 const home=l.objects.find(o=>o.id===resident.home);if(!home)return [l.spawn];
 const door=home.door??{x:home.x,y:home.y+3};
 let start:Point|null=null;for(const dy of [14,18,24,32,44]){const p={x:door.x,y:door.y+dy};if(canStand(l,p)){start=p;break;}}
 if(!start)return [l.spawn];
 const seed=hash(resident.id),waypoints=[start];
 for(const radius of [150,100,60,34]){
  const found:Point[]=[waypoints[0]];let current=start;
  for(let k=0;k<12&&found.length<5;k++){
   const ang=((seed%360)+k*30)*Math.PI/180,c={x:Math.round(start.x+Math.cos(ang)*radius),y:Math.round(start.y+Math.sin(ang)*radius*.7)};
   if(found.every(q=>Math.hypot(q.x-c.x,q.y-c.y)>=30)&&clear(l,current,c)){found.push(c);current=c;}
  }
  if(found.length>=3||radius===34){waypoints.splice(0,waypoints.length,...found);break;}
 }
 return waypoints.length<2?[start]:[...waypoints,...waypoints.slice(0,-1).reverse()];
}
export const patrolRoute=(l:VillageLayout)=>residentRoute(l,l.residents.find(r=>r.id==="rabbit")!);
const stride=[1,0,2,0];
export function patrolPosition(route:readonly Point[],seconds:number):Pose{
 const start=route[0]??{x:0,y:0};
 if(route.length<2)return {...start,frame:0,row:0,moving:false};
 const legs=route.slice(1).map((p,i)=>Math.hypot(p.x-route[i].x,p.y-route[i].y)/walkSpeed),cycle=legs.reduce((a,b)=>a+b+dwellSeconds,0);
 let t=Math.max(0,seconds)%cycle,row=0,walked=0;
 for(let i=0;i<legs.length;i++){const a=route[i],b=route[i+1],dx=b.x-a.x,dy=b.y-a.y;row=Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?0:1);
  if(t<legs[i]){const u=t/legs[i];return {x:a.x+dx*u,y:a.y+dy*u,frame:row*3+stride[Math.floor((walked+t*walkSpeed)/6)%4],row,moving:true};}
  t-=legs[i];walked+=legs[i]*walkSpeed;
  if(t<dwellSeconds)return {x:b.x,y:b.y,frame:row*3,row,moving:false};
  t-=dwellSeconds;
 }
 return {...start,frame:0,row:0,moving:false};
}
// Only houses whose resident has arrived (plus the shop) exist in the world.
// Shops whose owner is not unlocked are removed from the learner's world (facade, door and interior never exist).
// `unlocked` undefined keeps every shop (Studio owner preview); an array lists the released shop ids.
export function visibleLayout(l:VillageLayout,present:readonly string[],unlocked?:readonly string[]):VillageLayout{
 const homes=new Set(l.residents.filter(r=>present.includes(r.id)).map(r=>r.home));
 const hidden=new Set<string>();
 if(unlocked!==undefined){const open=new Set(unlocked);for(const lot of facadeLots(l)){if(!open.has(lot.id.slice(4)))hidden.add(lot.id);}}
 return {...l,unlocked,objects:l.objects.filter(o=>o.kind!=="house"||homes.has(o.id)||!o.resident||!l.residents.some(r=>r.home===o.id)),lots:(l.lots??[]).filter(x=>!(x&&typeof x==="object"&&hidden.has(String((x as {id?:unknown}).id))))};
}
