import {useState} from "react";
import {InlineNativeVideo} from "./InlineNativeVideo";
import {referenceReviewClip,referenceReviewAlternates} from "./lib/native-review-clips";
import type {NativeExampleKey} from "./lib/native-examples";

export function ReferenceVideoReview({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 return <PreviewAlternatives key={JSON.stringify([example.phase,example.chunk,example.variant,example.phrase])} {...{example,onOpen,onUnavailable}}/>;
}
function PreviewAlternatives({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 const [index,setIndex]=useState(0);
 const clip=referenceReviewClip(example);
 if(!clip)return null;
 const sources=[clip.src,...(referenceReviewAlternates[clip.id]??[])];
 return <InlineNativeVideo key={sources[index]} src={sources[index]} phrase={example.phrase} variant={clip.lang} start={clip.start} end={clip.end} transcript={clip.transcript} onPlay={onOpen} onUnavailable={()=>{if(index+1<sources.length)setIndex(index+1);else onUnavailable?.();}} credit={<>{clip.region} · {clip.credit} · <a href={clip.source} target="_blank" rel="noopener noreferrer">Source</a> · <a href={clip.licenceUrl} target="_blank" rel="noopener noreferrer">{clip.licence}</a> · <a href={clip.timedText} target="_blank" rel="noopener noreferrer">Captions</a></>}/>;
}
