// Studio-only foreground task time estimate; no telemetry, recording or account writes.
import {useEffect,useRef} from "react";
type Category="listening"|"speaking"|"reading"|"writing"|"interaction"|"exposure";
export function useStudioActiveTiming(enabled:boolean,key:string|null,category:Category|null){
 const totals=useRef<Record<Category,number>>({listening:0,speaking:0,reading:0,writing:0,interaction:0,exposure:0});
 useEffect(()=>{if(!enabled||!key||!category)return;
  let last=performance.now(),interaction=last;
  const sample=()=>{const now=performance.now(),delta=Math.max(0,Math.min(1500,now-last));last=now;if(document.visibilityState==="visible"&&document.hasFocus()&&now-interaction<=45000)totals.current[category]+=delta;};
  const activity=()=>{sample();interaction=performance.now();};
  const pause=()=>{last=performance.now();};
  window.addEventListener("pointerdown",activity);window.addEventListener("keydown",activity);window.addEventListener("focus",pause);window.addEventListener("blur",pause);document.addEventListener("visibilitychange",pause);
  const timer=window.setInterval(sample,1000);
  return()=>{sample();window.clearInterval(timer);window.removeEventListener("pointerdown",activity);window.removeEventListener("keydown",activity);window.removeEventListener("focus",pause);window.removeEventListener("blur",pause);document.removeEventListener("visibilitychange",pause);};
 },[enabled,key,category]);
 return totals;
}
