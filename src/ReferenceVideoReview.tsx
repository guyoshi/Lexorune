import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {useBackLayer} from "./lib/use-back-history";
import {RuneIcon} from "./RuneIcon";
import {referenceReviewClip} from "./lib/native-review-clips";
import type {NativeExampleKey} from "./lib/native-examples";

export function ReferenceVideoReview({example,onOpen}:{example:NativeExampleKey;onOpen?:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const clip=referenceReviewClip(example),[open,setOpen]=useState(false),[loading,setLoading]=useState(false),[ready,setReady]=useState(false),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const video=useRef<HTMLVideoElement>(null);
 function close(){video.current?.pause();setOpen(false);setLoading(false);setReady(false);setPlaying(false);setFailed(false);}
 useBackLayer(open?1:0,()=>{close();return true;},70);
 useEffect(()=>{if(!open||!loading||ready||failed)return;const t=setTimeout(()=>{video.current?.pause();setFailed(true);},12000);return()=>clearTimeout(t);},[open,loading,ready,failed]);
 if(!clip)return null;
 function play(){const v=video.current;if(!v||!clip||!ready)return;if(!v.paused){v.pause();return;}if(v.currentTime<clip.start||v.currentTime>=clip.end-.05)v.currentTime=clip.start;void v.play().catch(()=>setFailed(true));}
 return <div className="lesson-native-example">{!open?<button type="button" className="text-button native-example-link" onClick={()=>{onOpen?.();setOpen(true);}}><RuneIcon name="play"/>{l("Vídeo de teste","Test video")}</button>:<><div className="native-example-heading"><strong>{l("Na vida real","In real life")} · {locale==="en-GB"?clip.region:clip.regionPt}</strong><button type="button" className="text-button" onClick={close}>{l("Fechar","Close")}</button></div><small>{l("Prévia editorial, sotaque identificado. Carregar envia dados de conexão à Wikimedia.","Editorial preview, labelled accent. Loading sends connection data to Wikimedia.")}</small>{failed?<p role="status">{l("Vídeo indisponível. Continue com o áudio-modelo.","Video unavailable. Continue with the model audio.")}</p>:<><video ref={video} playsInline preload="none" aria-label={clip.transcript} onLoadedMetadata={e=>{const v=e.currentTarget;if(!Number.isFinite(v.duration)||v.duration<clip.end){setFailed(true);return;}v.currentTime=clip.start;setReady(true);}} onTimeUpdate={e=>{if(e.currentTarget.currentTime>=clip.end){e.currentTarget.pause();e.currentTarget.currentTime=clip.start;}}} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setFailed(true)}>{/* Load only after explicit button below; no script or API. */}</video><button type="button" className="secondary" disabled={loading&&!ready} onClick={()=>{const v=video.current;if(!v)return;if(!v.getAttribute("src")){setLoading(true);v.src=clip.src+"#t="+clip.start+","+clip.end;v.load();return;}play();}}>{ready?(playing?l("Pausar","Pause"):l("Reproduzir trecho","Play excerpt")):loading?l("Carregando…","Loading…"):l("Carregar vídeo","Load video")}</button></>}<p lang={clip.lang}>{clip.transcript}</p><small>{clip.credit} · <a href={clip.source} target="_blank" rel="noopener noreferrer">{l("Fonte","Source")}</a> · <a href={clip.licenceUrl} target="_blank" rel="noopener noreferrer">{clip.licence}</a> · <a href={clip.timedText} target="_blank" rel="noopener noreferrer">{l("Legenda original","Original captions")}</a></small></>}</div>;
}
