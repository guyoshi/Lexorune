import {useEffect,useRef} from "react";import type {RefObject} from "react";
export function useMapPinch(ref:RefObject<HTMLDivElement|null>,factor:number,setFactor:(v:number)=>void){
 const current=useRef(factor);current.current=factor;
 useEffect(()=>{const el=ref.current;if(!el)return;let start=0,base=1;
 const distance=(e:TouchEvent)=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 const begin=(e:TouchEvent)=>{if(e.touches.length!==2)return;start=distance(e);base=current.current;if(e.cancelable)e.preventDefault();};
 const move=(e:TouchEvent)=>{if(e.touches.length!==2||!start)return;if(e.cancelable)e.preventDefault();setFactor(Math.max(.5,Math.min(2.4,base*distance(e)/start)));};
 const end=()=>{start=0;};el.addEventListener("touchstart",begin,{passive:false});el.addEventListener("touchmove",move,{passive:false});el.addEventListener("touchend",end);el.addEventListener("touchcancel",end);return()=>{el.removeEventListener("touchstart",begin);el.removeEventListener("touchmove",move);el.removeEventListener("touchend",end);el.removeEventListener("touchcancel",end);};},[ref,setFactor]);
}
