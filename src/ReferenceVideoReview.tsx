import {useState} from "react";
import {useUi} from "./lib/i18n";
import {InlineNativeVideo} from "./InlineNativeVideo";
import {referenceReviewClip,referenceReviewAlternates} from "./lib/native-review-clips";
import type {NativeExampleKey} from "./lib/native-examples";

export function ReferenceVideoReview({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 return <PreviewAlternatives key={JSON.stringify([example.phase,example.chunk,example.variant,example.phrase])} {...{example,onOpen,onUnavailable}}/>;
}
function PreviewAlternatives({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB";
 const [index,setIndex]=useState(0),[failed,setFailed]=useState(false);
 const clip=referenceReviewClip(example);
 if(!clip)return null;
 const sources=[clip.src,...(referenceReviewAlternates[clip.id]??[])];
 return <>{!failed&&<InlineNativeVideo key={sources[index]} src={sources[index]} phrase={example.phrase} variant={clip.lang} start={clip.start} end={clip.end} transcript={clip.transcript} onPlay={onOpen} onUnavailable={()=>{if(index+1<sources.length)setIndex(index+1);else{setFailed(true);onUnavailable?.();}}} credit={<>{clip.region} · {clip.credit} · <a href={clip.source} target="_blank" rel="noopener noreferrer">Source</a> · <a href={clip.licenceUrl} target="_blank" rel="noopener noreferrer">{clip.licence}</a> · <a href={clip.timedText} target="_blank" rel="noopener noreferrer">Captions</a></>}/>}<p><a href={clip.source} target="_blank" rel="noopener noreferrer">{en?"Open original video":"Abrir vídeo original"}</a> · {Math.floor(clip.start/60)}:{String(Math.floor(clip.start%60)).padStart(2,"0")}–{Math.floor(clip.end/60)}:{String(Math.floor(clip.end%60)).padStart(2,"0")}</p>{failed&&<p role="status">{en?"The embedded video could not load. Open the original and check the excerpt; playback is not verified.":"Não foi possível carregar o vídeo incorporado. Abra o original e confira o trecho; a reprodução não foi verificada."}</p>}</>;
}
