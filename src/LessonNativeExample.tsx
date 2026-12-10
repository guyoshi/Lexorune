import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {nativeClipFor} from "./lib/native-examples";
import type {NativeExampleKey} from "./lib/native-examples";
import {useBackLayer} from "./lib/use-back-history";
// Optional discovery enrichment: no activity or receipt, no provider scripts,
// no network calls to a third party. An unavailable clip leaves the model intact.
export function LessonNativeExample({example,onOpen}:{example:NativeExampleKey;onOpen?:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const clip=nativeClipFor(example);
 const [open,setOpen]=useState(false),[failed,setFailed]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),video=useRef<HTMLVideoElement>(null);
 function clear(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}}
 function fail(){clear();video.current?.pause();setOpen(false);setFailed(true);}
 function arm(){if(timer.current===null)timer.current=setTimeout(fail,10000);}
 function close(){clear();video.current?.pause();setOpen(false);}
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);},[]);
 useBackLayer(open?1:0,()=>{close();return true;},70);
 if(!clip||failed)return null;
 return <div className="lesson-native-example">{!open?<button type="button" className="text-button native-example-link" onClick={()=>{onOpen?.();setOpen(true);arm();}}><RuneIcon name="play"/>{l("Ouvir na vida real","Hear it in real life")}</button>:<><div className="native-example-heading"><strong>{l("Na vida real","In real life")}</strong><button type="button" className="text-button" onClick={close}>{l("Fechar","Close")}</button></div><video ref={video} controls playsInline preload="auto" src={clip.src} aria-label={example.phrase} onLoadedData={clear} onPlaying={clear} onCanPlay={clear} onPause={clear} onWaiting={arm} onStalled={e=>{if(e.currentTarget.readyState<2)arm();}} onError={fail}><track kind="captions" src={clip.captions} srcLang={example.variant} label={example.variant} default/></video><details><summary>{l("Transcrição e fonte","Transcript and source")}</summary><p lang={example.variant}>{clip.transcript}</p><small>{clip.source} · {clip.rights}</small></details></>}</div>;
}
