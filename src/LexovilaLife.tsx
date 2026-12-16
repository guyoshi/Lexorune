import {useEffect,useRef,useState} from "react";
import type {VillageLayout} from "./lib/sanctuary/layout";
import {facadeLots} from "./lib/sanctuary/layout";
import {reducedMotion} from "./lib/performance";
// Vida ambiente da Lexovila: só SVG/CSS, sem colisão nem lógica de jogo. Substituível por sprites depois.
type Pt={x:number;y:number};
type Bird={k:number;kind:"sparrow"|"gull";phase:"perch"|"fly";x:number;y:number;dx:number;dy:number;dur:number;flip:boolean;n:number;delay:number};
const CHIMNEY:Record<string,[number,number]>={"home-02":[.45,.08],"home-09":[.8,.05],"home-10":[.41,.1],"home-11":[.34,.13],"home-14":[.23,.13],"home-16":[.23,.13]};
const hash=(s:string)=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);};
function BirdSvg({gull,fly}:{gull:boolean;fly:boolean}){
 const body=gull?"#f4f6f8":"#8a6a4a",wing=gull?"#9aa4ae":"#5b4430";
 return fly
  ?<svg viewBox="0 0 28 14" width={gull?26:18} height={gull?13:9} className="lv-flap"><path d="M1 9Q7 0 14 8Q21 0 27 9Q21 5 14 11Q7 5 1 9Z" fill={body} stroke={wing} strokeWidth="1.2" strokeLinejoin="round"/></svg>
  :<svg viewBox="0 0 24 20" width={gull?22:15} height={gull?18:12}><ellipse cx="11" cy="12" rx="8" ry="5.5" fill={body}/><circle cx="18" cy="8" r="3.6" fill={body}/><path d="M21 8l3 1-3 1z" fill="#e0a040"/><path d="M5 11q5-4 10 0q-5 4-10 0z" fill={wing}/><circle cx="19" cy="7.4" r=".8" fill="#222"/><path d="M9 17v3M13 17v3" stroke="#b98a58" strokeWidth="1.2"/></svg>;
}
export function LexovilaLife({layout,world,ambient,camera,halfW,halfH,lite}:{layout:VillageLayout;world:VillageLayout;ambient:string;camera:Pt;halfW:number;halfH:number;lite:boolean}){
 const [birds,setBirds]=useState<Bird[]>([]);const cam=useRef(camera);cam.current=camera;const hw=useRef(halfW),hh=useRef(halfH);hw.current=halfW;hh.current=halfH;
 const still=reducedMotion();
 useEffect(()=>{
  if(still)return;let alive=true,k=0;const timers=new Set<ReturnType<typeof setTimeout>>();const later=(f:()=>void,ms:number)=>{const t=setTimeout(()=>{timers.delete(t);if(alive)f();},ms);timers.add(t);};
  const trees=layout.objects.filter(o=>o.sprite?.includes("tree-")),pier=layout.objects.find(o=>o.id==="pier-2");
  const drop=(id:number)=>setBirds(b=>b.filter(x=>x.k!==id));
  const spawn=()=>{
   later(spawn,2600+Math.random()*3800);
   setBirds(cur=>{
    if(cur.length>=(lite?2:5))return cur;
    const c=cam.current,W=hw.current,H=hh.current,r=Math.random(),id=++k,left=Math.random()<.5;
    const flyAcross=(kind:"sparrow"|"gull",n:number):Bird=>{const y=c.y+(Math.random()-.5)*H*1.5,dy=(Math.random()-.5)*160,dur=kind==="gull"?13+Math.random()*5:8+Math.random()*4;return{k:id,kind,phase:"fly",x:left?c.x-W-60:c.x+W+60,y,dx:(left?1:-1)*(W*2+120),dy,dur,flip:!left,n,delay:0};};
    const leave=(b:Bird)=>{const lf=Math.random()<.5;later(()=>setBirds(cc=>cc.map(x=>x.k===b.k?{...x,phase:"fly",dx:(lf?-1:1)*(hw.current*2+200),dy:-80-Math.random()*120,dur:6+Math.random()*3,flip:!lf}:x)),3500+Math.random()*3500);later(()=>drop(b.k),12000);};
    let b:Bird;
    if(r<.38)b=flyAcross("sparrow",1+Math.floor(Math.random()*3));
    else if(r<.62)b=flyAcross("gull",2+Math.floor(Math.random()*3));
    else if(r<.85){const near=trees.filter(t=>Math.abs(t.x-c.x)<W&&Math.abs(t.y-c.y)<H);if(!near.length)return cur;const t=near[Math.floor(Math.random()*near.length)];b={k:id,kind:"sparrow",phase:"perch",x:t.x+(Math.random()-.5)*60,y:t.y+8,dx:0,dy:0,dur:0,flip:Math.random()<.5,n:1+Math.floor(Math.random()*2),delay:0};leave(b);}
    else{if(!pier||Math.abs(pier.x-c.x)>W||Math.abs(pier.y-c.y)>H)return cur;b={k:id,kind:"gull",phase:"perch",x:pier.x,y:pier.y-20,dx:0,dy:0,dur:0,flip:Math.random()<.5,n:2+Math.floor(Math.random()*3),delay:0};leave(b);}
    if(b.phase==="fly")later(()=>drop(b.k),b.dur*1000+800);
    return [...cur,b];
   });
  };
  later(spawn,1200);
  return()=>{alive=false;timers.forEach(clearTimeout);};
 },[still,lite,layout]);
 if(still)return null;
 const inV=(x:number,y:number,m=0)=>Math.abs(x-camera.x)<halfW+m&&Math.abs(y-camera.y)<halfH+m;
 const cherries=lite?[]:layout.objects.filter(o=>o.sprite?.includes("tree-cherry")&&inV(o.x,o.y,60)).slice(0,6);
 const homes=lite?[]:world.objects.filter(o=>o.kind==="house"&&o.sprite&&inV(o.x,o.y)).flatMap(o=>{const f=CHIMNEY[(o.sprite!.match(/home-\d+/)||[""])[0]];return f?[{o,f}]:[];});
 const shopWorkshop=lite?undefined:facadeLots(world,world.unlocked).find(l=>l.id==="lot-workshop"&&inV(l.rect[0]+l.rect[2]/2,l.rect[1]+l.rect[3]/2));
 const flowers=lite?[]:layout.objects.filter(o=>o.id.startsWith("flowers-")&&inV(o.x,o.y)).sort((a,b)=>hash(a.id)-hash(b.id)).slice(0,4);
 const sparks=lite?[]:(layout.water?.sparkles??[]).filter(([x,y])=>inV(x,y)).slice(0,16);
 const fish=lite?[]:(layout.water?.fish??[]).filter(([x,y])=>inV(x,y,120)).slice(0,4);
 const night=ambient==="night"||ambient==="evening";
 const lamps=night?layout.objects.filter(o=>o.sprite?.includes("lamp")&&inV(o.x,o.y)):[];
 const plaza=layout.plaza;
 const shops=night&&!lite?facadeLots(layout).filter(l=>inV(l.rect[0]+l.rect[2]/2,l.rect[1]+l.rect[3]/2)):[];
 return <>
  <div className="lv-water" aria-hidden="true">
   {sparks.map(([x,y],i)=><i key={"s"+i} className="lv-spark" style={{left:x,top:y,animationDelay:(hash(x+","+y)%30)/10+"s"}}/>)}
   {fish.map(([x1,y1,x2,y2],i)=><i key={"f"+i} className="lv-fish" style={{left:x1,top:y1,rotate:Math.atan2(y2-y1,x2-x1)+"rad",["--dx" as string]:(x2-x1)+"px",["--dy" as string]:(y2-y1)+"px",animationDelay:-i*3+"s"}}/>)}
  </div>
  <div className="lv-air" aria-hidden="true">
   {night&&lamps.map(o=><i key={o.id} className="lv-glow" style={{left:o.x,top:o.y-34,width:120,height:120}}/>)}
   {shops.map(l=><i key={l.id} className="lv-glow lv-glow-shop" style={{left:l.rect[0]+l.rect[2]/2,top:l.rect[1]+l.rect[3]*.6,width:l.rect[2]*1.1,height:l.rect[3]*.9}}/>)}
   {plaza&&!lite&&inV(plaza.x,plaza.y)&&Array.from({length:8},(_,i)=><i key={"d"+i} className="lv-drop" style={{left:plaza.x,top:plaza.y-14,["--dx" as string]:Math.round(Math.cos(i*.785)*18)+"px",animationDelay:i*.22+"s"}}/>)}
   {cherries.flatMap(o=>[0,1,2].map(j=><i key={o.id+j} className="lv-petal" style={{left:o.x-30+j*28,top:o.y-(o.h??80)*.75,animationDelay:-((hash(o.id)%40)/10+j*2.1)+"s"}}/>))}
   {homes.flatMap(({o,f})=>[0,1,2].map(j=><i key={o.id+"p"+j} className="lv-puff" style={{left:o.x-(o.w??118)/2+f[0]*(o.w??118),top:o.y-(o.h??100)+8+f[1]*(o.h??100),animationDelay:-j*1.5+"s"}}/>))}
   {shopWorkshop&&[0,1,2].map(j=><i key={"w"+j} className="lv-puff" style={{left:shopWorkshop.rect[0]+shopWorkshop.rect[2]*.78,top:shopWorkshop.rect[1]+shopWorkshop.rect[3]*.04,animationDelay:-j*1.5+"s"}}/>)}
   {flowers.map((o,i)=>i%2===0
    ?<i key={o.id} className={"lv-butterfly lv-path"+(1+i%2)} style={{left:o.x,top:o.y-26,color:["#f6a1c8","#ffd45a","#9ad0ff","#c9a2ff"][i%4],animationDelay:-i*2+"s"}}><svg viewBox="0 0 12 10" width="12" height="10"><path d="M6 5L1 1q-1 3 1 5zM6 5l5-4q1 3-1 5zM6 5L2 9q2 1 4-2zM6 5l4 4q-2 1-4-2z" fill="currentColor" stroke="#3a2a40" strokeWidth=".5"/></svg></i>
    :<i key={o.id} className="lv-bee lv-path3" style={{left:o.x,top:o.y-22,animationDelay:-i*1.3+"s"}}><svg viewBox="0 0 10 8" width="8" height="6"><ellipse cx="5" cy="4.5" rx="3.4" ry="2.6" fill="#f3c935"/><path d="M4 2v5M6.4 2v5" stroke="#3a2f1a" strokeWidth="1"/><ellipse cx="4" cy="1.8" rx="2" ry="1.2" fill="#fff" opacity=".8"/></svg></i>)}
   {birds.map(b=><div key={b.k} className={"lv-bird"+(b.phase==="fly"?" lv-fly":" lv-perch")} style={{left:b.x,top:b.y,["--dx" as string]:b.dx+"px",["--dy" as string]:b.dy+"px",animationDuration:b.phase==="fly"?b.dur+"s":undefined}}>
    {Array.from({length:b.n},(_,i)=><span key={i} style={{transform:`translate(${i*(b.phase==="fly"?-16:11)*(b.flip?-1:1)}px,${b.phase==="fly"?(i%2?9:-5):(i%2?3:0)}px) scaleX(${b.flip?-1:1})`}}><BirdSvg gull={b.kind==="gull"} fly={b.phase==="fly"}/></span>)}</div>)}
  </div>
 </>;
}
