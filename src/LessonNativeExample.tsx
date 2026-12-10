import {useState} from "react";
import {InlineNativeVideo} from "./InlineNativeVideo";
import {nativeClipFor} from "./lib/native-examples";
import type {NativeExampleKey} from "./lib/native-examples";

export function LessonNativeExample({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 return <NativeAlternatives key={JSON.stringify([example.phase,example.chunk,example.variant,example.phrase])} {...{example,onOpen,onUnavailable}}/>;
}
function NativeAlternatives({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 const [excluded,setExcluded]=useState<string[]>([]);
 const clip=nativeClipFor(example,undefined,excluded);
 if(!clip)return null;
 return <InlineNativeVideo key={clip.id} src={clip.src} phrase={example.phrase} variant={example.variant} captions={clip.captions} transcript={clip.transcript} credit={<>{clip.source} · {clip.rights}</>} onPlay={onOpen} onUnavailable={()=>{const next=[...excluded,clip.id];if(nativeClipFor(example,undefined,next))setExcluded(next);else onUnavailable?.();}}/>;
}
