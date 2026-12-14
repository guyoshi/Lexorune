import {beginSpeechDucking} from "./sfx.ts";
import {mediaSpeed} from "./media-speed.ts";
import type {MediaSpeed} from "./media-speed.ts";
export type VoiceChoice={voice:SpeechSynthesisVoice;exact:boolean};
export function findVoice(voices:SpeechSynthesisVoice[],locale:string,voiceIndex=0):VoiceChoice|undefined{
 const target=locale.toLowerCase(),base=target.split("-")[0];
 const exact=voices.filter(v=>v.lang.toLowerCase().replace(/_/g,"-")===target);
 if(exact.length)return {voice:exact[voiceIndex%exact.length],exact:true};
 const same=voices.find(v=>v.lang.toLowerCase().replace(/_/g,"-").split("-")[0]===base);
 return same?{voice:same,exact:false}:undefined;
}
export function stopSpeech(){if(typeof window!=="undefined"&&"speechSynthesis" in window)window.speechSynthesis.cancel();}

export type AudioState="idle"|"playing"|"played"|"fallback";
// Keep the utterance alive and ignore late callbacks after cancel, timeout or navigation.
export function createSpeechPlayer(timeoutMs=12000,allowSameLanguage=false,onVoice?:(locale:string)=>void,voiceIndex=0){
 let active:{utterance:SpeechSynthesisUtterance;engine:SpeechSynthesis;timer:ReturnType<typeof setTimeout>;release:()=>void}|null=null;
 let seq=0,retryTimer:ReturnType<typeof setTimeout>|null=null,clearVoiceWait:(()=>void)|null=null;
 function stop(){
  seq++;if(retryTimer!==null){clearTimeout(retryTimer);retryTimer=null;}clearVoiceWait?.();clearVoiceWait=null;const previous=active;active=null;
  if(previous){clearTimeout(previous.timer);previous.release();previous.utterance.onend=null;previous.utterance.onerror=null;try{previous.engine.cancel();}catch{}}
 }
 function play(text:string,locale:string,notify:(state:AudioState)=>void,rate:MediaSpeed=1){
  stop();const mine=seq;
  // Browsers often return no voices on the first call; wait briefly for them instead of failing.
  try{
   const e=typeof window!=="undefined"&&"speechSynthesis" in window?window.speechSynthesis:null;
   if(e&&e.getVoices().length===0&&typeof e.addEventListener==="function"){
    notify("playing");let done=false;
    let timer:ReturnType<typeof setTimeout>;
    const cleanup=()=>{if(done)return;done=true;clearTimeout(timer);e.removeEventListener("voiceschanged",go);clearVoiceWait=null;};
    const go=()=>{if(done)return;if(!e.getVoices().length)return;cleanup();if(seq===mine)start(text,locale,notify,rate);};
    clearVoiceWait=cleanup;e.addEventListener("voiceschanged",go);timer=setTimeout(()=>{if(done)return;cleanup();if(seq===mine)start(text,locale,notify,rate);},2000);return;
   }
  }catch{}
  start(text,locale,notify,rate);
 }
 function start(text:string,locale:string,notify:(state:AudioState)=>void,rate:MediaSpeed,retried=false){
  if(typeof window==="undefined"||!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){notify("fallback");return;}
  try{
   const engine=window.speechSynthesis,selected=findVoice(engine.getVoices(),locale,voiceIndex);
   if(!selected||!selected.exact&&!allowSameLanguage){notify("fallback");return;}
   onVoice?.(selected.voice.lang);
   if(engine.speaking||engine.pending)engine.cancel();
   if(engine.paused)engine.resume();
   const utterance=new SpeechSynthesisUtterance(text);
   utterance.voice=selected.voice;utterance.lang=selected.voice.lang;utterance.rate=.85*mediaSpeed(rate);
   const finish=(state:"played"|"fallback")=>{
    if(active?.utterance!==utterance)return;
    const previous=active;active=null;clearTimeout(previous.timer);previous.release();utterance.onend=null;utterance.onerror=null;
    if(state==="fallback"){try{engine.cancel();}catch{}}
    notify(state);
   };
   active={utterance,engine,release:beginSpeechDucking(),timer:setTimeout(()=>finish("fallback"),timeoutMs/mediaSpeed(rate))};
   let started=false;utterance.onstart=()=>{started=true;};
   utterance.onend=()=>finish("played");utterance.onerror=e=>{
    // Chrome/Google network voices can fail during cold start. Retry once, only
    // before playback began and never on explicit cancellation or permission errors.
    if(!started&&!retried&&["network","synthesis-failed","synthesis-unavailable","audio-busy","interrupted"].includes(e?.error)&&active?.utterance===utterance){
     const mine=seq,previous=active;active=null;clearTimeout(previous.timer);previous.release();utterance.onend=null;utterance.onerror=null;utterance.onstart=null;
     retryTimer=setTimeout(()=>{retryTimer=null;if(seq===mine)start(text,locale,notify,rate,true);},250);return;
    }finish("fallback");
   };
   notify("playing");engine.speak(utterance);
  }catch{stop();notify("fallback");}
 }
 return {play,stop};
}
