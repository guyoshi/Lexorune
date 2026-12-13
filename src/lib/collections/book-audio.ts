import {applyMediaSpeed,mediaSpeed} from "../media-speed.ts";
import type {MediaSpeed} from "../media-speed.ts";
import type {Book} from "./model.ts";
import type {AudioState} from "../speech.ts";
export function bookAudioCue(book:Book,page:number,segment:number){
 if(book.narration!=="recorded-book"||!book.recordedAudioRoot||!Number.isInteger(page)||!Number.isInteger(segment)||!book.pages[page]?.[segment]||segment>=26)return undefined;
 return book.recordedAudioRoot+"/"+book.locale+"/p"+String(page+1).padStart(2,"0")+"-"+String.fromCharCode(97+segment)+".webm"; // Opus em WebM (Safari 17.4+, Chrome, Firefox)
}
export function bookAudioManifest(book:Book){return book.pages.flatMap((page,p)=>page.map((segment,i)=>({path:bookAudioCue(book,p,i),locale:book.locale,page:p+1,speaker:segment.speaker??"narrator",text:segment.text}))).filter(x=>!!x.path);}
export function createRecordedBookPlayer(makeAudio:(path:string)=>HTMLAudioElement=path=>new Audio(path),timeoutMs=90000,retries=2,retryDelayMs=400){
 // One reusable element: lets the next cue start from the previous "ended" event even with the screen off.
 let rate:MediaSpeed=1;
 function setRate(value:MediaSpeed){rate=mediaSpeed(value);applyMediaSpeed(el,rate);}
 let el:HTMLAudioElement|null=null,current:{audio:HTMLAudioElement;timer:ReturnType<typeof setTimeout>}|null=null;
 function detach(){const old=current;current=null;if(!old)return null;clearTimeout(old.timer);old.audio.onended=null;old.audio.onerror=null;return old.audio;}
 function stop(){const audio=detach();if(!audio)return;audio.pause();audio.removeAttribute("src");audio.load();}
 function play(path:string,notify:(state:AudioState)=>void){
  detach();
  try{
   if(!el)el=makeAudio(path);else{el.src=path;}
   const audio=el;audio.preload="auto";applyMediaSpeed(audio,rate);let attempt=0;
   const entry:{audio:HTMLAudioElement;timer:ReturnType<typeof setTimeout>}={audio,timer:setTimeout(()=>finish("fallback"),timeoutMs/.7)};current=entry;
   const finish=(state:"played"|"fallback")=>{if(current!==entry)return;detach();notify(state);};
   // A failed load/play is retried silently a few times before the learner sees a fallback.
   const fail=()=>{
    if(current!==entry)return;
    if(attempt>=retries){finish("fallback");return;}
    attempt++;clearTimeout(entry.timer);entry.timer=setTimeout(()=>{
     if(current!==entry)return;
     entry.timer=setTimeout(()=>finish("fallback"),timeoutMs/.7);
     try{audio.load();applyMediaSpeed(audio,rate);void audio.play().catch(fail);}catch{finish("fallback");}
    },retryDelayMs*attempt);
   };
   audio.onended=()=>finish("played");audio.onerror=fail;notify("playing");
   void audio.play().catch(fail);
  }catch{stop();notify("fallback");}
 }
 return {play,stop,setRate};
}
type MediaHandlers={play?:()=>void;pause?:()=>void;next?:()=>void;previous?:()=>void};
/** Lock-screen / notification controls for the audiobook (Media Session API). Safe no-op where unsupported. */
export function setBookMediaSession(meta:{title:string;artist?:string;album?:string;artwork?:string}|null,handlers:MediaHandlers={},state:"playing"|"paused"|"none"="playing"){
 const ms=typeof navigator!=="undefined"?(navigator as Navigator&{mediaSession?:MediaSession}).mediaSession:undefined;if(!ms)return;
 try{
  ms.metadata=meta&&typeof MediaMetadata!=="undefined"?new MediaMetadata({title:meta.title,artist:meta.artist??"Lexorune",album:meta.album??"",artwork:meta.artwork?[{src:meta.artwork,sizes:"512x512",type:"image/webp"}]:[]}):null;
  const set=(a:MediaSessionAction,f?:()=>void)=>{try{ms.setActionHandler(a,f??null);}catch{}};
  set("play",handlers.play);set("pause",handlers.pause);set("stop",handlers.pause);set("nexttrack",handlers.next);set("previoustrack",handlers.previous);
  ms.playbackState=state;
 }catch{}
}
