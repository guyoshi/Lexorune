import {useEffect,useRef,useState} from "react";
import {addActiveSlot,changeDaily,dailyKey,emptyDaily,readDaily,sameDailyState} from "./daily-journey";
import type {JourneyScope,DailyState} from "./daily-journey";
import {syncDaily} from "./journey-sync";
export function useDailyState(a:JourneyScope|undefined):DailyState{
 const key=a?dailyKey(a):"";
 const [snapshot,setState]=useState(()=>({key,state:a?readDaily(a):emptyDaily()}));
 useEffect(()=>{
  const refresh=()=>{
   const date=new Date(),nextKey=a?dailyKey(a,date):"",state=a?readDaily(a,date):emptyDaily();
   setState(previous=>previous.key===nextKey&&sameDailyState(previous.state,state)?previous:{key:nextKey,state});
  };
  refresh();
  window.addEventListener("lexorune:daily",refresh);
  window.addEventListener("storage",refresh);
  const timer=setInterval(refresh,15000);
  return()=>{clearInterval(timer);window.removeEventListener("lexorune:daily",refresh);window.removeEventListener("storage",refresh);};
 },[a?.id,a?.target_locale]);
 return a?(snapshot.key===key?snapshot.state:readDaily(a)):emptyDaily();
}
// Keep one subscription per adventure. Navigation syncs once instead of tearing
// down the previous subscription (which also flushed) and immediately restarting it.
export function useJourneySync(a:JourneyScope|undefined,view:string){
 useEffect(()=>{
  if(!a)return;
  let alive=true;
  const sync=()=>{if(alive&&!document.hidden)void syncDaily(a).catch(()=>{});};
  const timer=setInterval(sync,20000);
  window.addEventListener("focus",sync);
  window.addEventListener("online",sync);
  document.addEventListener("visibilitychange",sync);
  return()=>{
   alive=false;
   clearInterval(timer);
   window.removeEventListener("focus",sync);
   window.removeEventListener("online",sync);
   document.removeEventListener("visibilitychange",sync);
   void syncDaily(a).catch(()=>{});
  };
 },[a?.id,a?.target_locale]);
 useEffect(()=>{
  if(a&&!document.hidden)void syncDaily(a).catch(()=>{});
 },[a?.id,a?.target_locale,view]);
}
// Only count visible, focused activity screens. No idle, background, or navigation time.
// Local bucket union avoids double-counting simultaneous tabs; no cross-device timing claim.
export function useActiveStudy(a:JourneyScope,active:boolean){
 const enabled=useRef(active);enabled.current=active;
 useEffect(()=>{let lastAction=Date.now(),previous=Date.now(),key=dailyKey(a),accumulated=0;
 const interact=()=>{lastAction=Date.now();};
 const visibility=()=>{previous=Date.now();if(!document.hidden&&document.hasFocus())lastAction=previous;};
 const timer=setInterval(()=>{const now=Date.now(),delta=now-previous;previous=now;if(key!==dailyKey(a)){key=dailyKey(a);accumulated=0;return;}if(!enabled.current||document.hidden||!document.hasFocus()||now-lastAction>45000||delta<500||delta>2000)return;accumulated+=delta;if(accumulated>=5000){accumulated-=5000;changeDaily(a,s=>addActiveSlot(s,now));}},1000);
 window.addEventListener("pointerdown",interact);window.addEventListener("keydown",interact);window.addEventListener("focus",visibility);document.addEventListener("visibilitychange",visibility);
 return()=>{clearInterval(timer);window.removeEventListener("pointerdown",interact);window.removeEventListener("keydown",interact);window.removeEventListener("focus",visibility);document.removeEventListener("visibilitychange",visibility);};
 },[a.id,a.target_locale]);
}
