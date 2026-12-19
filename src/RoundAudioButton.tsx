import {useEffect,useRef,useState} from "react";
import type {ButtonHTMLAttributes} from "react";
import {RuneIcon} from "./RuneIcon";
import {playbackFraction} from "./lib/audio-waveform";
import {useUi} from "./lib/i18n";
import "./round-audio.css";
type Props=Omit<ButtonHTMLAttributes<HTMLButtonElement>,"children"|"aria-label"|"aria-pressed"> & {kind:"record"|"play";label:string;active?:boolean;pending?:boolean;"data-record-mode"?:"hold"|"tap";"data-record-engaged"?:"true"|"false";"data-record-hint"?:string};
export function RoundAudioButton({kind,label,active:capturing=false,pending=false,className="",...props}:Props){
 const {locale}=useUi(),active=capturing&&(kind!=="record"||props["data-record-engaged"]!=="false"),tap=kind==="record"&&props["data-record-mode"]==="tap",name=tap?(active||pending?(locale==="en-GB"?"Click or tap to stop":"Clique ou toque para parar"):(locale==="en-GB"?"Click or tap to record":"Clique ou toque para gravar")):label;
 return <button {...props} type="button" className={"round-audio round-audio-"+kind+(kind==="record"?" hold-record":"")+" "+className} aria-label={name} title={kind==="play"?label:undefined} aria-description={props["data-record-hint"]} aria-pressed={active} aria-busy={pending||undefined} data-active={active?"true":"false"} data-pending={pending?"true":"false"} data-sfx="none"><RuneIcon name={kind==="record"?"mic":active?"pause":"play"}/>{kind==="record"&&<span className="record-activity" aria-hidden="true"><i/><i/><i/></span>}{props["data-record-hint"]&&<span className="record-gesture-hint" role="status">{props["data-record-hint"]}</span>}</button>;
}
export function LocalAudioButton({src,label,onPlaying,onProgress,fallbackSeconds,disabled}:{src:string;label?:string;fallbackSeconds?:number;disabled?:boolean;onPlaying?:(playing:boolean)=>void;onProgress?:(progress:number|null)=>void}){
 const {locale}=useUi(),en=locale==="en-GB",ref=useRef<HTMLAudioElement>(null),[playing,setPlaying]=useState(false),[error,setError]=useState(false);
 useEffect(()=>{setPlaying(false);setError(false);const el=ref.current;return()=>el?.pause();},[src]);
 function toggle(){const el=ref.current;if(!el)return;setError(false);if(!el.paused){el.pause();return;}document.querySelectorAll<HTMLAudioElement>("audio[data-round-local]").forEach(a=>{if(a!==el)a.pause();});void el.play().catch(()=>{setPlaying(false);setError(true);});}
 return <span className="round-local-audio"><audio ref={ref} data-round-local src={src} preload="metadata" onPlay={()=>{setPlaying(true);onPlaying?.(true);}} onPause={()=>{setPlaying(false);onPlaying?.(false);}} onTimeUpdate={e=>{const a=e.currentTarget;onProgress?.(playbackFraction(a.currentTime,a.duration,fallbackSeconds));}} onEnded={()=>{setPlaying(false);onPlaying?.(false);onProgress?.(null);}} onError={()=>{setPlaying(false);onPlaying?.(false);setError(true);}}/><RoundAudioButton kind="play" active={playing} disabled={disabled} label={playing?(en?"Pause audio":"Pausar áudio"):label??(en?"Play audio":"Ouvir áudio")} onClick={toggle}/>{error&&<small role="status">{en?"Audio unavailable.":"Áudio indisponível."}</small>}</span>;
}
