import {useEffect,useRef} from "react";
import {gameMix} from "./sfx";
import {AUTO_PLAY_DELAY_MS,createAutoPlaybackGate} from "./auto-playback";
// Manual actions cancel the pending attempt. An attempted item never auto-repeats on rerender.
export function useAutoPlayback(key:string|null,enabled:boolean,play:()=>void,stop:()=>void){
 const gate=useRef(createAutoPlaybackGate()),timer=useRef<ReturnType<typeof setTimeout>|null>(null),latest=useRef({play,stop});
 useEffect(()=>{latest.current={play,stop};});
 function clear(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}}
 function cancel(){clear();if(key!==null)gate.current.suppress(key);}
 useEffect(()=>{
  if(key===null)return;
  const hidden=()=>{if(document.hidden){clear();gate.current.suppress(key);latest.current.stop();}};
  document.addEventListener("visibilitychange",hidden);
  if(enabled&&gameMix().autoplayEnabled&&!document.hidden&&gate.current.available(key)){
   timer.current=setTimeout(()=>{timer.current=null;if(!document.hidden&&gameMix().autoplayEnabled&&gate.current.claim(key))latest.current.play();},AUTO_PLAY_DELAY_MS);
  }
  return()=>{clear();document.removeEventListener("visibilitychange",hidden);latest.current.stop();};
 },[key,enabled]);
 return cancel;
}
