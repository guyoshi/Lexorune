import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
import {howToSeenAccount,markHowToSeenAccount} from "./lib/collections/game-howto-account";
import {isSilent,setSilent,silentEvent,silentSyncEvent,deferredSpeech} from "./lib/silent-mode";
import {syncSilentSchedule} from "./lib/silent-sync";
import type {SilentScope} from "./lib/silent-mode";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import "./silent-mode.css";
export function useSilent(scope:SilentScope|undefined){const [value,setValue]=useState(()=>isSilent(scope));useEffect(()=>{const refresh=()=>setValue(isSilent(scope));const sync=()=>{if(scope)void syncSilentSchedule(scope);};refresh();sync();window.addEventListener(silentEvent,refresh);window.addEventListener("storage",refresh);window.addEventListener(silentSyncEvent,sync);window.addEventListener("focus",sync);window.addEventListener("online",sync);return()=>{window.removeEventListener(silentEvent,refresh);window.removeEventListener("storage",refresh);window.removeEventListener(silentSyncEvent,sync);window.removeEventListener("focus",sync);window.removeEventListener("online",sync);};},[scope?.id,scope?.target_locale]);return !!scope&&value;}
const silentIntroKey="silent-mode";
export function SilentToggle({scope,disabled=false}:{scope:SilentScope;disabled?:boolean}){
 const silent=useSilent(scope),{locale}=useUi(),en=locale==="en-GB",[error,setError]=useState(false),[intro,setIntro]=useState(false),[toast,setToast]=useState("");
 const title=silent?(en?"Enable speaking":"Reativar fala"):(en?"I can't speak right now":"Não posso falar agora");
 useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(""),2200);return()=>window.clearTimeout(id);},[toast]);
 async function click(){
  const next=!silent;setError(!setSilent(scope,next));
  if(next&&!(await howToSeenAccount(silentIntroKey))){setIntro(true);void markHowToSeenAccount(silentIntroKey);return;}
  setToast(next?(en?"Silent mode on":"Modo silencioso ativo"):(en?"Silent mode off":"Modo silencioso desativado"));
 }
 return <span className="silent-toggle-wrap"><button type="button" className="secondary silent-toggle" aria-pressed={silent} title={title} aria-label={title} disabled={disabled} onClick={()=>void click()}><RuneIcon name={silent?"mic-off":"mic"}/></button>{error&&<small role="alert">{en?"Could not save":"Não foi possível salvar"}</small>}
 {toast&&createPortal(<div className="silent-toast" role="status">{toast}</div>,document.body)}
 {intro&&createPortal(<div className="silent-intro-backdrop" onClick={()=>setIntro(false)}><div className="silent-intro" role="dialog" aria-modal="true" aria-label={en?"Silent mode":"Modo silencioso"} onClick={e=>e.stopPropagation()}><div className="silent-intro-art" aria-hidden="true">🚌🤫</div><strong>{en?"Silent mode is on":"Modo silencioso ativado"}</strong><p>{en?"Use it when you can't speak, like on a bus. Speaking exercises wait for later; the rest continues.":"Use quando não puder falar, como no ônibus. Os exercícios de fala ficam para depois; o resto continua."}</p><button type="button" onClick={()=>setIntro(false)}>OK</button></div></div>,document.body)}
 </span>;
}
export function SilentPause({scope,onExit}:{scope:SilentScope;onExit:()=>void}){const {locale}=useUi(),en=locale==="en-GB";return <div className="silent-pause"><p role="status">{en?"Speaking is paused. Your progress is saved; resume when you can speak.":"Fala pausada. Seu progresso está salvo; retome quando puder falar."}</p><button type="button" onClick={()=>setSilent(scope,false)}>{en?"Enable speaking":"Reativar fala"}</button><button type="button" className="secondary" onClick={onExit}>{en?"Resume later":"Retomar depois"}</button></div>;}
export function DeferredSpeechHint({scope}:{scope:SilentScope}){const silent=useSilent(scope),{locale}=useUi(),en=locale==="en-GB";return silent||deferredSpeech(scope).length>0?<Tip label={en?"Deferred speaking":"Fala pendente"}>{silent?(en?"Speaking is paused. Resume when you can speak.":"A fala está pausada. Retome quando puder falar."):(en?"Deferred speaking exercises will return in review.":"Os exercícios de fala adiados serão recuperados na revisão.")}</Tip>:null;}
