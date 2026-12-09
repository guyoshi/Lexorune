import {useEffect} from "react";
import {setLearnerOpeningReady} from "./sfx";

// Two animation frames allow the first real screen to paint before arming audio.
// Cleanup revokes permission if the screen disappears before sound can start.
export function useLearnerOpening(ready:boolean){
 useEffect(()=>{
  if(!ready)return;
  let second=0;
  const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>setLearnerOpeningReady(true));});
  return()=>{cancelAnimationFrame(first);cancelAnimationFrame(second);setLearnerOpeningReady(false);};
 },[ready]);
}
