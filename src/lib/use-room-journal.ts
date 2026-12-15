import {useEffect} from "react";
import {flushJournalActivity} from "./journal-sync";
import {addJournalSlot} from "./learning-journal";
import type {JournalActivity} from "./learning-journal";
// Approximate visible/focused activity; never count idle/background or use as proof.
export function useRoomJournal(adventure:string|undefined,locale:string,kind:JournalActivity|undefined,id:string|undefined,active:boolean,continuous=false){
 useEffect(()=>{if(!adventure||!kind||!id||!active)return;let lastAction=Date.now(),previous=lastAction,accumulated=0;
 const flush=()=>{void flushJournalActivity({id:adventure,target_locale:locale},kind,id);};const syncTimer=setInterval(flush,30000);
 const action=()=>{lastAction=Date.now();};const visibility=()=>{previous=Date.now();if(!document.hidden&&document.hasFocus())lastAction=previous;};
 const timer=setInterval(()=>{const now=Date.now(),delta=now-previous;previous=now;if(document.hidden||!document.hasFocus()||!continuous&&now-lastAction>45000||delta<500||delta>2000)return;accumulated+=delta;if(accumulated>=5000){accumulated-=5000;addJournalSlot(adventure,locale,kind,id,now);}},1000);
 window.addEventListener("pointerdown",action);window.addEventListener("keydown",action);window.addEventListener("focus",visibility);document.addEventListener("visibilitychange",visibility);
 return()=>{clearInterval(timer);clearInterval(syncTimer);flush();window.removeEventListener("pointerdown",action);window.removeEventListener("keydown",action);window.removeEventListener("focus",visibility);document.removeEventListener("visibilitychange",visibility);};
 },[adventure,locale,kind,id,active,continuous]);
}
