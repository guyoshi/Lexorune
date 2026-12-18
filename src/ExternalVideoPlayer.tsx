import {RuneIcon} from "./RuneIcon";
import {RepeatExcerpt} from "./RepeatExcerpt";
import {MediaSpeedControl} from "./MediaSpeedControl";
import {applyMediaSpeed} from "./lib/media-speed";
import type {MediaSpeed} from "./lib/media-speed";
import {useEffect,useRef,useState} from "react";
import {BackIcon} from "./BackIcon";
import {useUi} from "./lib/i18n";
import {useBackLayer} from "./lib/use-back-history";
import {beginSpeechDucking} from "./lib/sfx";
import type {ExternalSource} from "./lib/collections/cinema-sources";
export const seekStep=5;
/** Third-party video played inside the app: official YouTube embed or a public MP4. Never opens another site. */
export function ExternalVideoPlayer({item,onClose,onPlayingChange}:{item:ExternalSource;onClose:()=>void;onPlayingChange?:(playing:boolean)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const embed=item.embed,frame=useRef<HTMLIFrameElement>(null),video=useRef<HTMLVideoElement>(null),time=useRef(0),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const [rate,setRate]=useState<MediaSpeed>(1);
 useEffect(()=>{onPlayingChange?.(false);return()=>onPlayingChange?.(false);},[item.id,retry,onPlayingChange]);
 function changeRate(value:MediaSpeed){setRate(value);applyMediaSpeed(video.current,value);}
 useBackLayer(1,()=>{onClose();return true;},85);
 // YouTube reports its position through postMessage once we say we are listening.
 useEffect(()=>{if(embed?.kind!=="youtube")return;const receive=(e:MessageEvent)=>{if(e.source!==frame.current?.contentWindow||typeof e.data!=="string")return;try{const d=JSON.parse(e.data);const t=d?.info?.currentTime;if(typeof t==="number")time.current=t;}catch{/* not a player message */}};window.addEventListener("message",receive);return()=>window.removeEventListener("message",receive);},[embed]);
 useEffect(()=>{const release=beginSpeechDucking();return()=>release();},[]);
 function listen(){frame.current?.contentWindow?.postMessage(JSON.stringify({event:"listening",id:1,channel:"widget"}),"*");}
 function seek(delta:number){
  if(embed?.kind==="mp4"){const v=video.current;if(v){const end=Number.isFinite(v.duration)?v.duration:Infinity;v.currentTime=Math.max(0,Math.min(end,v.currentTime+delta));}return;}
  const t=Math.max(0,time.current+delta);time.current=t;frame.current?.contentWindow?.postMessage(JSON.stringify({event:"command",func:"seekTo",args:[t,true]}),"*");
 }
 if(!embed)return null;
 const lang=item.locale.slice(0,2);
 const src=embed.kind==="youtube"?"https://www.youtube-nocookie.com/embed/"+embed.id+"?rel=0&playsinline=1&modestbranding=1&enablejsapi=1&cc_load_policy=1&cc_lang_pref="+lang+"&hl="+lang+"&origin="+encodeURIComponent(location.origin):embed.url;
 return <article className="room-film external-film">
  <div className="film-topbar"><button type="button" className="film-back back-chevron" aria-label={l("Voltar à coleção","Back to collection")} onClick={onClose}><BackIcon/></button><h2 lang={item.locale}>{item.title}</h2></div>
  <div className="film-stage">
   {embed.kind==="youtube"?<iframe key={retry} ref={frame} className="external-frame" title={item.title} src={src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={listen}/>
   :<video key={retry} ref={video} controls controlsList="nodownload" playsInline preload="metadata" src={src} onLoadedMetadata={e=>applyMediaSpeed(e.currentTarget,rate)} onPlaying={()=>onPlayingChange?.(true)} onPause={()=>onPlayingChange?.(false)} onWaiting={()=>onPlayingChange?.(false)} onSeeking={()=>onPlayingChange?.(false)} onSeeked={e=>{const v=e.currentTarget;onPlayingChange?.(!v.paused&&!v.ended&&v.readyState>=3);}} onEnded={()=>onPlayingChange?.(false)} onError={()=>{onPlayingChange?.(false);setError(true);}}/>}
  </div>
  {error&&<div role="alert" className="film-error"><p>{l("Não foi possível carregar o vídeo.","Could not load the video.")}</p><button type="button" className="secondary" onClick={()=>{setError(false);setRetry(n=>n+1);}}>{l("Tentar novamente","Retry")}</button></div>}
  <div className="film-controls compact-film-controls">{embed.kind==="mp4"&&<MediaSpeedControl rate={rate} onChange={changeRate}/>}<details className="film-more"><summary aria-label={l("Mais opções","More options")} title={l("Mais opções","More options")}><RuneIcon name="settings"/></summary><div className="film-more-panel">{embed.kind==="mp4"?<RepeatExcerpt media={video}/>:<button type="button" className="film-toggle" onClick={()=>{seek(-5);frame.current?.contentWindow?.postMessage(JSON.stringify({event:"command",func:"playVideo",args:[]}),"*");}}>{l("Reouvir 5 s","Replay 5 s")}</button>}<SeekButtons onSeek={seek}/></div></details></div>
  <small className="film-credit">{item.credit}</small>
 </article>;
}
export function SeekButtons({onSeek}:{onSeek:(delta:number)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 return <><button type="button" className="film-toggle film-seek" aria-label={l("Voltar "+seekStep+" segundos","Back "+seekStep+" seconds")} onClick={()=>onSeek(-seekStep)}>−{seekStep}s</button><button type="button" className="film-toggle film-seek" aria-label={l("Avançar "+seekStep+" segundos","Forward "+seekStep+" seconds")} onClick={()=>onSeek(seekStep)}>+{seekStep}s</button></>;
}
