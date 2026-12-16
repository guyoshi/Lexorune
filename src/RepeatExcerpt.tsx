import {useEffect,useRef} from "react";
import {useUi} from "./lib/i18n";
import type {Cue} from "./lib/collections/vtt";

export function RepeatExcerpt({media,cues=[],start=0,end,before}:{media:{readonly current:HTMLMediaElement|null};cues?:readonly Cue[];start?:number;end?:number;before?:()=>void}){
 const {locale}=useUi(),cancel=useRef(()=>{});
 useEffect(()=>()=>cancel.current(),[]);
 function repeat(){
  const v=media.current;if(!v||v.readyState<1)return;
  cancel.current();before?.();
  const t=v.currentTime, cue=[...cues].reverse().find(c=>c.start<=t);
  const a=cue?.start??Math.max(start,t-5),b=cue?.end??Math.min(end??v.duration,Math.max(start+5,t));
  let frame=0;
  function clear(){cancelAnimationFrame(frame);v?.removeEventListener("pause",clear);v?.removeEventListener("seeking",clear);}
  function tick(){
   if(!v)return;
   if(v.currentTime>=b){clear();v.pause();return;}
   frame=requestAnimationFrame(tick);
  }
  cancel.current=clear;
  v.currentTime=a;
  void v.play().then(()=>{if(cancel.current!==clear||v.paused)return;v.addEventListener("pause",clear);v.addEventListener("seeking",clear);tick();}).catch(clear);
 }
 return <button type="button" className="film-toggle" onClick={repeat}>{locale==="en-GB"?"Replay excerpt":"Repetir trecho"}</button>;
}
