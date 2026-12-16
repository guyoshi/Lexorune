import {useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import type {RoomKind} from "./lib/collections/model";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {playRoomEffect} from "./lib/sfx";
import {reducedMotion} from "./lib/performance";
export function RoomShelf({kind,count,children}:{kind:RoomKind;count:number;children:ReactNode}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const rail=useRef<HTMLDivElement>(null),last=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null),intent=useRef(false);
 const [position,setPosition]=useState({prev:false,next:false,first:1,last:count});
 function measure(){const el=rail.current;if(!el)return;const cards=Array.from(el.children) as HTMLElement[],x=el.scrollLeft,w=el.clientWidth,base=cards[0]?.offsetLeft??0;const visible=cards.map((c,i)=>({i,start:c.offsetLeft-base,end:c.offsetLeft-base+c.offsetWidth})).filter(c=>c.end>x+8&&c.start<x+w-8);const first=(visible[0]?.i??0)+1,end=(visible.at(-1)?.i??0)+1;setPosition({prev:x>4,next:x+w<el.scrollWidth-4,first,last:end});if(intent.current&&last.current!==first){playRoomEffect(kind,"select");}last.current=first;intent.current=false;}
 useEffect(()=>{const el=rail.current;if(!el)return;el.scrollLeft=0;last.current=1;intent.current=false;measure();const ro=new ResizeObserver(()=>{intent.current=false;measure();});ro.observe(el);return()=>{ro.disconnect();if(timer.current!==null)clearTimeout(timer.current);};},[count,kind]);
 function scroll(){if(timer.current!==null)clearTimeout(timer.current);timer.current=setTimeout(measure,120);}
 function shift(dir:number){const el=rail.current;if(!el)return;intent.current=true;const first=el.firstElementChild as HTMLElement|null;const gap=parseFloat(getComputedStyle(el).columnGap)||0;const step=(first?.offsetWidth??el.clientWidth)+gap;const n=Math.max(1,Math.floor(el.clientWidth/step));playRoomEffect(kind,"select");intent.current=false;const span=position.last-position.first,nf=Math.min(Math.max(1,position.first+dir*n),Math.max(1,count-span));last.current=nf;setPosition(p=>({...p,first:nf,last:Math.min(count,nf+span)}));el.scrollBy({left:dir*step*n,behavior:reducedMotion()?"instant":"smooth"});}
 return <section className={"room-shelf shelf-"+kind+(count===1?" shelf-single":"")} aria-label={l("Seleção","Selection")}>
 <div className="room-shelf-rail" ref={rail} onScroll={scroll} onPointerDown={()=>{intent.current=true;}} onWheel={()=>{intent.current=true;}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();shift(e.key==="ArrowRight"?1:-1);}}}>{children}</div>
 {count>1&&(position.prev||position.next)&&<div className="room-shelf-nav"><button type="button" className="secondary" data-sfx="none" disabled={!position.prev} aria-label={l("Anterior","Previous")} onClick={()=>shift(-1)}><RuneIcon name="chevronback"/></button><small aria-live="polite">{position.first===position.last?position.first:`${position.first}–${position.last}`} / {count}</small><button type="button" className="secondary shelf-next" data-sfx="none" disabled={!position.next} aria-label={l("Próximo","Next")} onClick={()=>shift(1)}><RuneIcon name="chevronback"/></button></div>}
 </section>;
}
