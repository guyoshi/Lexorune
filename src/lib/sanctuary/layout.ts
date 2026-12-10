// Spatial data contract shared with Work. Coordinates are source pixels, not viewport pixels.
export const layoutUrl="/lexovila/map/layout.json";
export type Point={x:number;y:number};
export type Atlas={columns:number;rows:number;cellWidth:number;cellHeight:number;drawWidth:number;drawHeight:number};
type Footprint={type:"circle";dx:number;dy:number;r:number}|{type:"rect";dx:number;dy:number;w:number;h:number};
export type MapObject=Point&{id:string;kind:"house"|"nature";variant:number;footprint?:Footprint;door?:Point};
export type VillageLayout={version:1;coordinateSystem:"source-pixels";size:{width:number;height:number};assets:Record<"ground"|"buildings"|"nature"|"rabbit",string>;atlas:Record<"buildings"|"nature"|"rabbit",Atlas>;walkablePolygon:[number,number][];waterHoles:(Point&{rx:number;ry:number})[];spawn:Point;objects:MapObject[]};
const positive=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n)&&n>0;
const finite=(n:unknown):n is number=>typeof n==="number"&&Number.isFinite(n);
const point=(p:any)=>p&&finite(p.x)&&finite(p.y);
export function assetPath(path:string):string|null{
 if(typeof path!=="string"||!/^\.{1,2}\/[a-z0-9/_-]+\.webp$/i.test(path))return null;
 const resolved=new URL(path,"https://local.invalid"+layoutUrl);
 return resolved.origin==="https://local.invalid"&&resolved.pathname.startsWith("/lexovila/")?resolved.pathname:null;
}
export function parseLayout(raw:unknown):VillageLayout|null{
 if(!raw||typeof raw!=="object")return null;
 const l=raw as VillageLayout;
 if(l.version!==1||l.coordinateSystem!=="source-pixels"||!l.size||!positive(l.size.width)||!positive(l.size.height)||l.size.width>8192||l.size.height>8192||!point(l.spawn))return null;
 if(!l.assets||!["ground","buildings","nature","rabbit"].every(k=>assetPath(l.assets[k as keyof VillageLayout["assets"]])))return null;
 if(!l.atlas||!["buildings","nature","rabbit"].every(k=>{const a=l.atlas[k as keyof VillageLayout["atlas"]];return a&&[a.columns,a.rows,a.cellWidth,a.cellHeight,a.drawWidth,a.drawHeight].every(positive)&&Number.isInteger(a.columns)&&Number.isInteger(a.rows)&&a.columns*a.rows<=100;}))return null;
 if(l.atlas.rabbit.columns<3||l.atlas.rabbit.rows<4)return null;
 if(!Array.isArray(l.walkablePolygon)||l.walkablePolygon.length<3||l.walkablePolygon.some(p=>!Array.isArray(p)||p.length!==2||!p.every(finite)))return null;
 if(!Array.isArray(l.waterHoles)||l.waterHoles.some(h=>!point(h)||!positive(h.rx)||!positive(h.ry)))return null;
 if(!Array.isArray(l.objects)||l.objects.length>2000||new Set(l.objects.map(o=>o?.id)).size!==l.objects.length)return null;
 for(const o of l.objects){if(!point(o)||typeof o.id!=="string"||!["house","nature"].includes(o.kind)||!Number.isInteger(o.variant)||o.variant<0)return null;const a=l.atlas[o.kind==="house"?"buildings":"nature"];if(o.variant>=a.columns*a.rows)return null;const f=o.footprint;if(f&&(!finite(f.dx)||!finite(f.dy)||(f.type==="circle"?!positive(f.r):f.type==="rect"?!(positive(f.w)&&positive(f.h)):true)))return null;if(o.door&&!point(o.door))return null;}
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
