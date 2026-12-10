import {useLayoutEffect,useRef,useState} from "react";
import type {PointerEvent,KeyboardEvent} from "react";
import {adjacentPage,turnDirection,turnProgress,shouldCompleteTurn,foldGeometry} from "./book-turn.ts";
import type {TurnDirection} from "./book-turn.ts";
type Turn={direction:TurnDirection;progress:number;settling:boolean};
type Drag={id:number;x:number;y:number;width:number;direction:TurnDirection|0;surface:HTMLElement};
const reduced=()=>typeof window!=="undefined"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function useBookTurn(page:number,count:number,enabled:boolean,commit:(next:number)=>void){
 const [turn,setTurn]=useState<Turn|null>(null),drag=useRef<Drag|null>(null),busy=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null),frame=useRef<number|null>(null),automatic=useRef<(()=>void)|null>(null),latest=useRef({page,count,enabled,commit});latest.current={page,count,enabled,commit};
 function release(){const d=drag.current;drag.current=null;if(d?.surface.hasPointerCapture(d.id)){try{d.surface.releasePointerCapture(d.id);}catch{}}}
 function clear(){release();if(timer.current!==null)clearTimeout(timer.current);timer.current=null;if(frame.current!==null)cancelAnimationFrame(frame.current);frame.current=null;busy.current=false;automatic.current=null;}
 function reset(){clear();setTurn(null);}
 useLayoutEffect(()=>{reset();return clear;},[page,enabled]);
 useLayoutEffect(()=>{const cancel=()=>{const complete=automatic.current;reset();complete?.();};window.addEventListener("resize",cancel);window.addEventListener("blur",cancel);document.addEventListener("visibilitychange",cancel);return()=>{window.removeEventListener("resize",cancel);window.removeEventListener("blur",cancel);document.removeEventListener("visibilitychange",cancel);clear();};},[]);
 function settle(direction:TurnDirection,progress:number,accept:boolean,animateStart=false,autoCommit?:(next:number)=>void){
  const startPage=latest.current.page,next=adjacentPage(startPage,latest.current.count,direction);release();
  if(!latest.current.enabled||next===null){reset();return;}
  if(reduced()||autoCommit&&document.hidden){reset();if(accept)(autoCommit??latest.current.commit)(next);return;}
  busy.current=true;
  const complete=()=>{if(accept&&latest.current.enabled&&latest.current.page===startPage)(autoCommit??latest.current.commit)(next);};
  if(autoCommit)automatic.current=complete;
  const finish=()=>{timer.current=null;busy.current=false;automatic.current=null;setTurn(null);complete();};
  if(animateStart){setTurn({direction,progress:.015,settling:false});frame.current=requestAnimationFrame(()=>{frame.current=requestAnimationFrame(()=>{frame.current=null;setTurn({direction,progress:1,settling:true});timer.current=setTimeout(finish,260);});});}
  else {setTurn({direction,progress:accept?1:0,settling:true});timer.current=setTimeout(finish,260);}
 }
 function request(direction:TurnDirection){if(busy.current||drag.current||!latest.current.enabled)return;if(adjacentPage(latest.current.page,latest.current.count,direction)!==null)settle(direction,0,true,true);}
 function requestAutomatic(direction:TurnDirection,commitNext:(next:number)=>void){reset();if(latest.current.enabled&&adjacentPage(latest.current.page,latest.current.count,direction)!==null){settle(direction,0,true,true,commitNext);return true;}return false;}
 function onPointerDown(e:PointerEvent<HTMLElement>){
  if(!e.isPrimary){if(drag.current)reset();return;}
  if(!enabled||busy.current||drag.current||e.button!==0||!(e.target instanceof Element)||e.target.closest("button,a,input,textarea,select,[contenteditable],.room-glossary"))return;
  // Preserve native Android edge-back gestures and pinch zoom.
  if(e.pointerType==="touch"&&(e.clientX<22||e.clientX>window.innerWidth-22))return;
  if(e.pointerType==="mouse"&&window.getSelection()?.toString())return;
  const surface=e.currentTarget;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:surface.getBoundingClientRect().width,direction:0,surface};
  try{surface.setPointerCapture(e.pointerId);}catch{reset();}
 }
 function onPointerMove(e:PointerEvent<HTMLElement>){
  const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.direction){
   if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){reset();return;}
   const direction=turnDirection(dx,dy);if(!direction)return;
   if(adjacentPage(page,count,direction)===null){reset();return;}d.direction=direction;
  }
  if(e.cancelable)e.preventDefault();
  if(!reduced())setTurn({direction:d.direction,progress:turnProgress(dx,d.width,d.direction),settling:false});
 }
 function onPointerUp(e:PointerEvent<HTMLElement>){
  const d=drag.current;if(!d||d.id!==e.pointerId)return;
  if(!d.direction){reset();return;}
  const progress=turnProgress(e.clientX-d.x,d.width,d.direction);settle(d.direction,progress,shouldCompleteTurn(progress,d.width));
 }
 function onPointerCancel(e:PointerEvent<HTMLElement>){if(drag.current?.id===e.pointerId)reset();}
 function onKeyDown(e:KeyboardEvent<HTMLElement>){
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||!(e.target instanceof Element)||e.target.closest("input,textarea,select,[contenteditable],.room-glossary"))return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();request(e.key==="ArrowRight"?1:-1);}
 }
 const preview=turn?adjacentPage(page,count,turn.direction):null;
 return {turn,preview,geometry:turn?foldGeometry(turn.progress,turn.direction):null,request,requestAutomatic,reset,onKeyDown,pointer:{onPointerDown,onPointerMove,onPointerUp,onPointerCancel,onLostPointerCapture:onPointerCancel}};
}
