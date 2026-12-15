import {useEffect,useRef,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import {adultMemoryEligible} from "./lib/personal-memory";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {useSilent} from "./SilentMode";
import {capsuleLimitMs,capsuleLimitBytes,capsuleWorlds,readCapsules,saveCapsule,capsuleSlotLabel} from "./lib/time-capsules";
import type {CapsuleSlot} from "./lib/time-capsules";
import "./time-capsules.css";
const supported=()=>typeof MediaRecorder!=="undefined"&&!!navigator.mediaDevices?.getUserMedia;
type Draft={blob:Blob;duration:number;url:string};
// Convite opcional de cápsula do tempo, mostrado dentro do jogo (início da Ilha e fim de cada mundo). A tela "Cápsulas do tempo" só mostra e abre.
export function slotFor(id:string):CapsuleSlot{if(id==="island-start")return {id,level:"A1"};const w=capsuleWorlds.find(x=>id===x[0]+"-end");return {id,level:w?w[2]:"A1"};}
export function CapsuleInvite({adventure,profile,slotId,onClose}:{adventure:Adventure;profile?:Profile;slotId:string;onClose:(saved:boolean)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,silent=useSilent(adventure),adult=adultMemoryEligible(profile?.birth_date),slot=slotFor(slotId);
 const [error,setError]=useState(""),[consent,setConsent]=useState(false),[state,setState]=useState<"idle"|"permission"|"recording"|"draft"|"saving">("idle"),[draft,setDraft]=useState<Draft|null>(null),[seconds,setSeconds]=useState(0),[ready,setReady]=useState(false);
 const mounted=useRef(true),generation=useRef(0),stream=useRef<MediaStream|null>(null),recorder=useRef<MediaRecorder|null>(null),timer=useRef<ReturnType<typeof setInterval>|null>(null),draftUrl=useRef<string|null>(null);
 const clearTimer=()=>{if(timer.current!==null){clearInterval(timer.current);timer.current=null;}};
 const release=()=>{stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;};
 const clearDraft=()=>{if(draftUrl.current)URL.revokeObjectURL(draftUrl.current);draftUrl.current=null;setDraft(null);};
 function cancel(){generation.current++;clearTimer();const r=recorder.current;recorder.current=null;if(r&&r.state!=="inactive")try{r.stop();}catch{}release();clearDraft();setState("idle");setSeconds(0);}
 async function start(){if(!adult||silent||!slot||!consent||state!=="idle"||!supported())return;setError("");clearDraft();setState("permission");const gen=++generation.current;
 try{const input=await navigator.mediaDevices.getUserMedia({audio:true});if(!mounted.current||generation.current!==gen||document.hidden){input.getTracks().forEach(t=>t.stop());if(mounted.current&&generation.current===gen)cancel();return;}stream.current=input;
 const mime=["audio/webm;codecs=opus","audio/mp4","audio/webm","audio/ogg;codecs=opus"].find(x=>MediaRecorder.isTypeSupported(x));const r=mime?new MediaRecorder(input,{mimeType:mime}):new MediaRecorder(input);
 recorder.current=r;const parts:Blob[]=[];let total=0;const started=performance.now();r.ondataavailable=e=>{if(generation.current!==gen)return;total+=e.data.size;if(total>capsuleLimitBytes){cancel();setError(l("Gravação muito grande. Tente novamente.","Recording too large. Try again."));return;}if(e.data.size)parts.push(e.data);};
 r.onerror=()=>{if(generation.current===gen){cancel();setError(l("Não conseguimos gravar.","Could not record."));}};
 r.onstop=()=>{if(generation.current!==gen||!mounted.current)return;clearTimer();release();recorder.current=null;const duration=Math.min(capsuleLimitMs+3000,Math.round(performance.now()-started)),blob=new Blob(parts,{type:r.mimeType||parts[0]?.type||"audio/webm"});if(blob.size===0||blob.size>capsuleLimitBytes||duration<1000||!blob.type.startsWith("audio/")){setState("idle");setError(l("Grave pelo menos um segundo de voz.","Record at least one second of speech."));return;}const url=URL.createObjectURL(blob);draftUrl.current=url;setDraft({blob,duration,url});setState("draft");};
 r.start(500);setSeconds(0);setState("recording");timer.current=setInterval(()=>{const elapsed=performance.now()-started;setSeconds(Math.min(45,Math.floor(elapsed/1000)));if(elapsed>=capsuleLimitMs&&r.state==="recording")r.stop();},200);
 }catch{if(generation.current===gen&&mounted.current){cancel();setError(l("Microfone indisponível. Você pode tentar depois.","Microphone unavailable. You can try later."));}}}
 async function seal(){if(!slot||!draft||state!=="draft")return;setState("saving");setError("");try{await saveCapsule(adventure,slot,draft.blob,draft.duration);if(!mounted.current)return;clearDraft();setState("idle");onClose(true);}catch{if(mounted.current){setError(l("Não foi possível guardar a gravação. Verifique o espaço do aparelho.","Could not save your recording. Check device storage."));setState("draft");}}}
 useEffect(()=>{mounted.current=true;let alive=true;void readCapsules(adventure).then(rows=>{if(!alive)return;if(rows.some(r=>r.slot===slotId)||!adult||!supported())onClose(false);else setReady(true);}).catch(()=>{if(alive)onClose(false);});const hide=()=>{if(document.hidden&&(recorder.current||stream.current))cancel();};document.addEventListener("visibilitychange",hide);return()=>{alive=false;mounted.current=false;generation.current++;clearTimer();const r=recorder.current;if(r&&r.state!=="inactive")try{r.stop();}catch{}release();if(draftUrl.current)URL.revokeObjectURL(draftUrl.current);document.removeEventListener("visibilitychange",hide);};},[]);
 useEffect(()=>{if(silent&&(state==="recording"||state==="permission"))cancel();},[silent,state]);

 const skip=()=>{if(state==="saving")return;cancel();onClose(false);};
 if(!ready)return null;
 return <section className="capsule-invite" role="dialog" aria-modal="true" aria-label={l("Cápsula do tempo","Time capsule")}><div className="capsule-envelope"><RuneIcon name="mic"/><h3>{capsuleSlotLabel(slotId,locale==="en-GB")}</h3></div>
 <p>{l("Conte um pouco sobre você, do seu jeito.","Tell us a little about yourself, in your own words.")}</p>
 {error&&<p role="alert">{error}</p>}
 {!consent?<><button type="button" onClick={()=>setConsent(true)}>{l("Quero gravar","I want to record")}</button><Tip>{l("Gravação opcional, até 45 segundos, guardada só neste aparelho. Sem IA, envio ou avaliação. Fica selada até o fim do nível; você pode excluir ou exportar quando quiser.","Optional recording, up to 45 seconds, stored only on this device. No AI, upload or assessment. Sealed until the end of the level; you can delete or export it whenever you wish.")}</Tip></>
 :state==="idle"?<button type="button" disabled={silent} onClick={()=>void start()}><RuneIcon name="mic"/> {l("Gravar","Record")}</button>
 :state==="permission"?<button type="button" className="secondary" onClick={cancel}>{l("Cancelar","Cancel")}</button>
 :state==="recording"?<><progress value={seconds} max={45}/><p role="status">{seconds}s / 45s</p><button type="button" onClick={()=>{const r=recorder.current;if(r?.state==="recording")r.stop();}}>{l("Parar","Stop")}</button><button type="button" className="text-button" onClick={cancel}>{l("Descartar","Discard")}</button></>
 :draft?<><audio controls src={draft.url}/><button type="button" disabled={state==="saving"} onClick={()=>void seal()}>{l("Selar cápsula","Seal capsule")}</button><button type="button" className="secondary" disabled={state==="saving"} onClick={cancel}>{l("Gravar de novo","Record again")}</button></>:null}
 {silent&&<p>{l("Desative o modo silencioso quando puder falar.","Turn off silent mode when you can speak.")}</p>}
 <button type="button" className="text-button" disabled={state==="saving"} onClick={skip}>{l("Agora não","Not now")}</button></section>;
}
