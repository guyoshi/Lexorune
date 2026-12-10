import type {Book} from "./model.ts";
import type {AudioState} from "../speech.ts";
export function bookAudioCue(book:Book,page:number,segment:number){
 if(book.narration!=="recorded-book"||!book.recordedAudioRoot||!Number.isInteger(page)||!Number.isInteger(segment)||!book.pages[page]?.[segment]||segment>=26)return undefined;
 return book.recordedAudioRoot+"/"+book.locale+"/p"+String(page+1).padStart(2,"0")+"-"+String.fromCharCode(97+segment)+".mp3";
}
export function bookAudioManifest(book:Book){return book.pages.flatMap((page,p)=>page.map((segment,i)=>({path:bookAudioCue(book,p,i),locale:book.locale,page:p+1,speaker:segment.speaker??"narrator",text:segment.text}))).filter(x=>!!x.path);}
export function createRecordedBookPlayer(makeAudio:(path:string)=>HTMLAudioElement=path=>new Audio(path),timeoutMs=90000){
 let current:{audio:HTMLAudioElement;timer:ReturnType<typeof setTimeout>}|null=null;
 function stop(){const old=current;current=null;if(!old)return;clearTimeout(old.timer);old.audio.onended=null;old.audio.onerror=null;old.audio.pause();old.audio.removeAttribute("src");old.audio.load();}
 function play(path:string,notify:(state:AudioState)=>void){
  stop();
  try{
   const audio=makeAudio(path);audio.preload="auto";
   const finish=(state:"played"|"fallback")=>{if(current?.audio!==audio)return;stop();notify(state);};
   current={audio,timer:setTimeout(()=>finish("fallback"),timeoutMs)};
   audio.onended=()=>finish("played");audio.onerror=()=>finish("fallback");notify("playing");
   void audio.play().catch(()=>finish("fallback"));
  }catch{stop();notify("fallback");}
 }
 return {play,stop};
}
