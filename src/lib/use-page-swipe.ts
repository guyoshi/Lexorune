import {isMainTab} from "./main-navigation";
import {useEffect} from "react";
import {swipeDestination,neutralSwipeTarget} from "./page-swipe";
import type {SwipeTab} from "./page-swipe";
import {playSwipeSfx} from "./sfx";
export function usePageSwipe(view:string,enabled:boolean,navigate:(tab:SwipeTab)=>void){
 useEffect(()=>{if(!enabled||!isMainTab(view))return;const root=document.querySelector(".shell.signed-in");if(!root)return;
 let start:{id:number;x:number;y:number;t:number;kind:string}|null=null,ignoreClickUntil=0;
 const down=(e:PointerEvent)=>{if(start){start=null;return;}if(!e.isPrimary||e.button!==0||!neutralSwipeTarget(e.target,root)||document.querySelector('[aria-modal="true"],dialog[open],.menu-panel'))return;start={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),kind:e.pointerType};};
 const move=(e:PointerEvent)=>{if(!start||start.id!==e.pointerId)return;const x=e.clientX-start.x,y=e.clientY-start.y;if(Math.abs(y)>18&&Math.abs(y)>Math.abs(x)*.85){start=null;return;}if(Math.abs(x)>18&&Math.abs(x)>Math.abs(y)*1.6&&e.cancelable)e.preventDefault();};
 const up=(e:PointerEvent)=>{const s=start;start=null;if(!s||s.id!==e.pointerId||window.getSelection()?.toString())return;const next=swipeDestination(view,e.clientX-s.x,e.clientY-s.y,performance.now()-s.t,root.clientWidth);if(!next)return;ignoreClickUntil=performance.now()+400;if(e.cancelable)e.preventDefault();playSwipeSfx();navigate(next);};
 const cancel=()=>{start=null;};
 // The capture-phase click blocker lives across the tab change just long enough for a generated click.
 function finish(e:PointerEvent){up(e);if(ignoreClickUntil){const limit=ignoreClickUntil;ignoreClickUntil=0;const clear=()=>{window.removeEventListener("click",suppress,true);window.removeEventListener("pointerdown",clear,true);};const suppress=(event:MouseEvent)=>{if(performance.now()<limit&&event.detail>0){event.preventDefault();event.stopImmediatePropagation();}clear();};window.addEventListener("click",suppress,true);window.addEventListener("pointerdown",clear,true);setTimeout(clear,400);}}
 root.addEventListener("pointerdown",down as EventListener);window.addEventListener("pointermove",move,{passive:false});window.addEventListener("pointerup",finish);window.addEventListener("pointercancel",cancel);window.addEventListener("blur",cancel);
 return()=>{root.removeEventListener("pointerdown",down as EventListener);window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",finish);window.removeEventListener("pointercancel",cancel);window.removeEventListener("blur",cancel);};
 },[view,enabled,navigate]);
}
