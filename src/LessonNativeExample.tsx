import {InlineNativeVideo} from "./InlineNativeVideo";
import {nativeClipFor} from "./lib/native-examples";
import type {NativeExampleKey} from "./lib/native-examples";

export function LessonNativeExample({example,onOpen,onUnavailable}:{example:NativeExampleKey;onOpen?:()=>void;onUnavailable?:()=>void}){
 const clip=nativeClipFor(example);
 if(!clip)return null;
 return <InlineNativeVideo key={clip.id} src={clip.src} phrase={example.phrase} variant={example.variant} captions={clip.captions} transcript={clip.transcript} credit={<>{clip.source} · {clip.rights}</>} onPlay={onOpen} onUnavailable={onUnavailable}/>;
}
