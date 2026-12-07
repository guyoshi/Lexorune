import {useEffect,useState} from "react";
import {addActiveSlot,changeDaily,dailyKey,emptyDaily,readDaily} from "./daily-journey";
import type {JourneyScope,DailyState} from "./daily-journey";
export function useDailyState(a:JourneyScope|undefined):DailyState{const key=a?dailyKey(a):"";const [snapshot,setState]=useState(()=>({key,state:a?readDaily(a):emptyDaily()}));useEffect(()=>{const refresh=()=>setState({key:a?dailyKey(a):"",state:a?readDaily(a):emptyDaily()});refresh();window.addEventListener("lexorune:daily",refresh);window.addEventListener("storage",refresh);const timer=setInterval(refresh,15000);return()=>{clearInterval(timer);window.removeEventListener("lexorune:daily",refresh);window.removeEventListener("storage",refresh);};},[a?.id,a?.target_locale]);return a?(snapshot.key===key?snapshot.state:readDaily(a)):emptyDaily();}
// Only count visible, focused activity screens. No idle, background, or navigation time.
// Local bucket union avoids double-counting simultaneous tabs; no cross-device timing claim.
export function useActiveStudy(a:JourneyScope,active:boolean){
 useEffect(()=>{if(!active)return;let lastAction=Date.now(),previous=Date.now(),key=dailyKey(a);
 const interact=()=>{lastAction=Date.now();};
 const visibility=()=>{previous=Date.now();if(!document.hidden&&document.hasFocus())lastAction=previous;};
 const timer=setInterval(()=>{const now=Date.now(),delta=now-previous;previous=now;if(key!==dailyKey(a)){key=dailyKey(a);return;}if(document.hidden||!document.hasFocus()||now-lastAction>45000||delta<4000||delta>7500)return;changeDaily(a,s=>addActiveSlot(s,now));},5000);
 window.addEventListener("pointerdown",interact);window.addEventListener("keydown",interact);window.addEventListener("focus",visibility);document.addEventListener("visibilitychange",visibility);
 return()=>{clearInterval(timer);window.removeEventListener("pointerdown",interact);window.removeEventListener("keydown",interact);window.removeEventListener("focus",visibility);document.removeEventListener("visibilitychange",visibility);};
 },[a.id,a.target_locale,active]);
}
