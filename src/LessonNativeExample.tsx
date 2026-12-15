import {useState} from "react";
import {InlineNativeVideo} from "./InlineNativeVideo";
import {nativeClipFor} from "./lib/native-examples";
import {approvedNativeClips} from "./lib/native-examples";
import type {NativeExampleKey,LicensedNativeClip} from "./lib/native-examples";

export function LessonNativeExample({example,onOpen,onUnavailable,released=[]}:{example:NativeExampleKey;released?:readonly LicensedNativeClip[];onOpen?:()=>void;onUnavailable?:(asset?:string)=>void}){
 return <NativeAlternatives key={JSON.stringify([example.phase,example.chunk,example.variant,example.phrase])} {...{example,onOpen,onUnavailable,released}}/>;
}
function NativeAlternatives({example,onOpen,onUnavailable,released=[]}:{example:NativeExampleKey;released?:readonly LicensedNativeClip[];onOpen?:()=>void;onUnavailable?:(asset?:string)=>void}){
 const [excluded,setExcluded]=useState<string[]>([]);
 const clips=[...approvedNativeClips,...released];
 const clip=nativeClipFor(example,clips,excluded);
 if(!clip)return null;
 return <InlineNativeVideo key={clip.id} report={{...example,item:example.chunk,kind:"video",asset:clip.id}} src={clip.src} phrase={example.phrase} variant={example.variant} captions={clip.captions} transcript={clip.transcript} credit={<>{clip.source} · {clip.rights}</>} onPlay={onOpen} onUnavailable={()=>{const next=[...excluded,clip.id];if(nativeClipFor(example,clips,next))setExcluded(next);else onUnavailable?.(clip.id);}}/>;
}
