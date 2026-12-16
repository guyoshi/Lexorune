import {RepeatExcerpt} from "./RepeatExcerpt";
import {MediaSpeedControl} from "./MediaSpeedControl";
import {applyMediaSpeed} from "./lib/media-speed";
import type {MediaSpeed} from "./lib/media-speed";
import {useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {ReportFlag} from "./ReportFlag";
import type {ContentReportTarget} from "./lib/content-report";
type Props={src:string;phrase:string;variant:string;start?:number;end?:number;captions?:string;transcript:string;credit:ReactNode;onPlay?:()=>void;onUnavailable?:()=>void;onPlaybackStarted?:()=>void;onPlaybackEnd?:()=>void;report?:ContentReportTarget};
// Visible in the discovery screen immediately. One play/pause control, no autoplay.
// A video error or stalled download removes only the optional media, never the expression.
export function InlineNativeVideo({src,phrase,variant,start=0,end,captions,transcript,credit,onPlay,onUnavailable,onPlaybackStarted,onPlaybackEnd,report}:Props){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [failed,setFailed]=useState(false),[playing,setPlaying]=useState(false);
 const [rate,setRate]=useState<MediaSpeed>(1);
 function changeRate(value:MediaSpeed){setRate(value);applyMediaSpeed(video.current,value);}
 const video=useRef<HTMLVideoElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),requested=useRef(false);
 function clear(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}}
 function fail(){clear();requested.current=false;video.current?.pause();setFailed(true);onUnavailable?.();}
 function arm(){if(timer.current===null)timer.current=setTimeout(fail,10000);}
 useEffect(()=>{arm();return()=>{clear();};},[src]);
 function toggle(){const v=video.current;if(!v)return;if(!v.paused||requested.current){requested.current=false;v.pause();clear();return;}
  requested.current=true;onPlay?.();arm();
  if(v.readyState>=1&&(v.currentTime<start-.05||end!==undefined&&v.currentTime>=end-.05))v.currentTime=start;
  void v.play().catch(()=>{if(requested.current)fail();});
 }
 if(failed)return null;
 return <div className="lesson-native-example inline-native-example">
  <div className="native-video-frame">
   <video ref={video} playsInline preload="auto" src={src+(end!==undefined?"#t="+start+","+end:"")} aria-label={phrase} onLoadedMetadata={e=>{const v=e.currentTarget;applyMediaSpeed(v,rate);if(end!==undefined&&(!Number.isFinite(v.duration)||v.duration+.05<end)){fail();return;}if(v.currentTime<start-.05)v.currentTime=start;}} onLoadedData={()=>{if(!requested.current)clear();}} onPlaying={()=>{clear();requested.current=true;setPlaying(true);onPlaybackStarted?.();}} onPause={()=>{requested.current=false;clear();setPlaying(false);}} onEnded={()=>{requested.current=false;clear();setPlaying(false);onPlaybackEnd?.();}} onTimeUpdate={e=>{const v=e.currentTarget;if(end!==undefined&&v.currentTime>=end){requested.current=false;v.pause();v.currentTime=start;onPlaybackEnd?.();}}} onWaiting={arm} onStalled={e=>{if(e.currentTarget.readyState<2)arm();}} onError={fail}>{captions&&<track kind="captions" src={captions} srcLang={variant} label={variant} default/>}</video>
   <button type="button" className="native-video-play" aria-label={playing?l("Pausar vídeo","Pause video"):l("Reproduzir vídeo","Play video")} onClick={toggle}><RuneIcon name={playing?"pause":"play"}/></button>
  </div>
  <div className="native-video-tools"><MediaSpeedControl rate={rate} onChange={changeRate}/><RepeatExcerpt media={video} start={start} end={end} before={onPlay}/>{captions&&<button type="button" className="film-toggle" onClick={()=>{const t=video.current?.textTracks[0];if(t)t.mode=t.mode==="showing"?"disabled":"showing";}}>{l("Legenda","Subtitles")}</button>}<Tip kind="info" label={l("Créditos e transcrição","Credits and transcript")}><span className="native-video-transcript" lang={variant}>{transcript}</span><small className="native-video-attribution">{credit}</small></Tip>{report&&<ReportFlag kind="video" asset={report.asset} where={report} onOpen={()=>{requested.current=false;video.current?.pause();clear();}}/>}</div>
 </div>;
}
