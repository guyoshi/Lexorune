import {InlineNativeVideo} from "./InlineNativeVideo";
import {referenceReviewClip} from "./lib/native-review-clips";
import type {NativeExampleKey} from "./lib/native-examples";

export function ReferenceVideoReview({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 const clip=referenceReviewClip(example);
 if(!clip)return null;
 return <InlineNativeVideo key={clip.id} src={clip.src} phrase={example.phrase} variant={clip.lang} start={clip.start} end={clip.end} transcript={clip.transcript} onPlay={onOpen} onUnavailable={onUnavailable} credit={<>{clip.region} · {clip.credit} · <a href={clip.source} target="_blank" rel="noopener noreferrer">Source</a> · <a href={clip.licenceUrl} target="_blank" rel="noopener noreferrer">{clip.licence}</a> · <a href={clip.timedText} target="_blank" rel="noopener noreferrer">Captions</a></>}/>;
}
