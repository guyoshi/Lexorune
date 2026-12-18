import {recordingLimitMs} from "./recording-preference.ts";
import {beginSpeechDucking} from "./sfx.ts";
// Browser recognition is a limited lexical recovery signal, never phoneme/pronunciation scoring.
type RecognitionEvent={results:ArrayLike<ArrayLike<{transcript:string;confidence:number}>>};
type Recogniser={lang:string;continuous:boolean;interimResults:boolean;maxAlternatives:number;onresult:((event:RecognitionEvent)=>void)|null;onerror:(()=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void;stop:()=>void};
type RecognitionConstructor=new()=>Recogniser;
function constructor(){if(typeof window==="undefined")return undefined;const w=window as unknown as {SpeechRecognition?:RecognitionConstructor;webkitSpeechRecognition?:RecognitionConstructor};return w.SpeechRecognition??w.webkitSpeechRecognition;}
export function oralAvailable(){return !!constructor();}
export function spokenMatch(transcript:string,aliases:readonly string[]){const clean=(s:string)=>s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/g," ").trim();return !!clean(transcript)&&aliases.some(x=>clean(x)===clean(transcript));}
export function createOralCapture(){let active:Recogniser|null=null,timer:ReturnType<typeof setTimeout>|null=null,release:(()=>void)|null=null,requestFinish:(()=>void)|null=null;
 function stop(){requestFinish=null;release?.();release=null;if(timer!==null){clearTimeout(timer);timer=null;}const r=active;active=null;if(r){r.onresult=null;r.onerror=null;r.onend=null;try{r.abort();}catch{}}}
 function start(locale:string,receive:(state:"recognised"|"unavailable",text?:string)=>void,examples?:readonly string[],captureEnded?:()=>void){stop();const C=constructor();if(!C){receive("unavailable");return;}try{const r=new C();active=r;release=beginSpeechDucking();r.lang=locale;r.continuous=false;r.interimResults=false;r.maxAlternatives=1;const finish=(state:"recognised"|"unavailable",text?:string)=>{if(active!==r)return;stop();receive(state,text);};r.onresult=e=>{const t=e.results[0]?.[0]?.transcript;if(t?.trim())finish("recognised",t);else finish("unavailable");};r.onerror=()=>finish("unavailable");r.onend=()=>finish("unavailable");requestFinish=()=>{if(active!==r||!requestFinish)return;requestFinish=null;captureEnded?.();if(timer!==null)clearTimeout(timer);timer=setTimeout(()=>finish("unavailable"),2500);try{r.stop();}catch{finish("unavailable");}};timer=setTimeout(()=>requestFinish?.(),recordingLimitMs(examples));r.start();}catch{stop();receive("unavailable");}}
 function finishCapture(){requestFinish?.();}
 return {start,stop,finishCapture};}
