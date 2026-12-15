import {useState} from "react";
import {useUi} from "./lib/i18n";
import {InlineNativeVideo} from "./InlineNativeVideo";
import {referenceReviewClip,referenceReviewAlternates} from "./lib/native-review-clips";
import type {NativeExampleKey} from "./lib/native-examples";

export function ReferenceVideoReview({example,onOpen,onUnavailable,editorial=false}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:(asset?:string)=>void;editorial?:boolean}){
 return <PreviewAlternatives key={JSON.stringify([example.phase,example.chunk,example.variant,example.phrase])} {...{example,onOpen,onUnavailable,editorial}}/>;
}
function PreviewAlternatives({example,onOpen,onUnavailable,editorial}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:(asset?:string)=>void;editorial:boolean}){
 const {locale}=useUi(),en=locale==="en-GB";
 const [index,setIndex]=useState(0),[failed,setFailed]=useState(false),[playback,setPlayback]=useState<"idle"|"started"|"end">("idle");
 const clip=referenceReviewClip(example);
 if(!clip)return null;
 const sources=[clip.src,...(referenceReviewAlternates[clip.id]??[])];
 return <>{!failed&&<InlineNativeVideo key={sources[index]} report={{...example,item:example.chunk,kind:"video",asset:clip.id+":rendition:"+index}} src={sources[index]} phrase={example.phrase} variant={clip.lang} start={clip.start} end={clip.end} transcript={clip.transcript} onPlay={onOpen} onPlaybackStarted={()=>setPlayback(p=>p==="end"?p:"started")} onPlaybackEnd={()=>setPlayback("end")} onUnavailable={()=>{setPlayback("idle");if(index+1<sources.length)setIndex(index+1);else{setFailed(true);onUnavailable?.(clip.id+":rendition:"+index);}}} credit={<>{clip.region} · {clip.credit} · {clip.licence}{editorial&&<> · <a href={clip.licenceUrl} target="_blank" rel="noopener noreferrer">{en?"Rights":"Direitos"}</a> · <a href={clip.timedText} target="_blank" rel="noopener noreferrer">{en?"Captions":"Legendas"}</a></>}</>}/>}{editorial&&!failed&&<small role="status">{en?"Playback in this preview: ":"Reprodução nesta prévia: "}{playback==="end"?(en?"end reached; verify sound and context yourself":"fim atingido; confira o som e o contexto"):playback==="started"?(en?"started":"iniciada"):(en?"not yet observed":"ainda não observada")} · {en?"source":"fonte"} {index+1}/{sources.length}</small>}{editorial&&<p><a href={clip.source} target="_blank" rel="noopener noreferrer">{en?"Open original video":"Abrir vídeo original"}</a> · {Math.floor(clip.start/60)}:{String(Math.floor(clip.start%60)).padStart(2,"0")}–{Math.floor(clip.end/60)}:{String(Math.floor(clip.end%60)).padStart(2,"0")}</p>}{failed&&editorial&&<p role="status">{en?"The embedded video could not load. Playback is not verified.":"Não foi possível carregar o vídeo incorporado. A reprodução não foi verificada."}</p>}</>;
}
