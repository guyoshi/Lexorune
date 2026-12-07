import {beginSpeechDucking} from "./sfx.ts";
import {supabase} from "./supabase";
import {courseAudioBucket,courseAudioKey} from "./audio-key";
import {createSpeechPlayer} from "./speech";
import type {AudioState} from "./speech";
// Existing approved assets first, device speech only as a fallback. No generation from learner clicks.
export function createCourseAudioPlayer(){
 const speech=createSpeechPlayer();let token=0,player:HTMLAudioElement|null=null,url:string|null=null,timer:ReturnType<typeof setTimeout>|null=null,release:(()=>void)|null=null;
 function unduck(){release?.();release=null;}
 function clear(){if(timer!==null){clearTimeout(timer);timer=null;}if(player){player.onended=null;player.onerror=null;player.pause();player.removeAttribute("src");player=null;}if(url){URL.revokeObjectURL(url);url=null;}}
 function stop(){token++;clear();speech.stop();unduck();}
 function play(text:string,locale:string,notify:(state:AudioState)=>void){
  stop();release=beginSpeechDucking();const current=token;let fallbackStarted=false;
  const fallback=()=>{if(current!==token||fallbackStarted)return;fallbackStarted=true;clear();speech.play(text,locale,state=>{if(current===token){if(state!=="playing")unduck();notify(state);}});};
  if(!supabase||typeof Audio==="undefined"){fallback();return;}
  const client=supabase;notify("playing");timer=setTimeout(fallback,3000);
  void(async()=>{try{const key=await courseAudioKey(locale,text);const result=await client.storage.from(courseAudioBucket).download(key);if(current!==token||fallbackStarted)return;if(result.error||!result.data){fallback();return;}clear();url=URL.createObjectURL(result.data);player=new Audio(url);player.onended=()=>{if(current===token&&!fallbackStarted){clear();unduck();notify("played");}};player.onerror=fallback;timer=setTimeout(fallback,30000);await player.play();}catch{fallback();}})();
 }
 return {play,stop};
}
