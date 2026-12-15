import {useReleasedNativeClips} from "./useReleasedNativeClips";
import {useState} from "react";
import {ReportFlag} from "./ReportFlag";
import {useUi} from "./lib/i18n";
import {photoForScene} from "./lib/external-media";
import {greetingVisualFor} from "./lib/greeting-visuals";
import {islandSceneImages} from "./lib/worlds/island/scenes";
import {sceneForPhase} from "./lib/application-scenes";
import {ApplicationScene} from "./ApplicationScene";
import {LessonNativeExample} from "./LessonNativeExample";
import {ReferenceVideoReview} from "./ReferenceVideoReview";
import {nativeClipFor} from "./lib/native-examples";
import {referenceReviewClip} from "./lib/native-review-clips";
import type {NativeExampleKey} from "./lib/native-examples";

function GreetingDiscoveryPhoto({example}:{example:NativeExampleKey}){
 const {locale}=useUi(),en=locale==="en-GB",visual=greetingVisualFor(example.phase,example.chunk),[failed,setFailed]=useState(false),[loaded,setLoaded]=useState(false);
 if(!visual)return null;
 const photo=photoForScene(visual.photo),night=example.chunk==="greet-night"||example.chunk==="greet-evening";
 const alt=photo?.alt[en?1:0]??(en?"People meeting":"Pessoas se encontrando");
 const background=islandSceneImages(visual.fallback==="departure"?"pier":"welcomeSquare");
 return <div className="greeting-discovery-photo reported-media">
 {(!photo||failed)?<ApplicationScene id={visual.fallback==="departure"?"station":visual.fallback} reportContext={{...example,item:example.chunk}}/>:<figure className="greeting-photo-frame">
 {!loaded&&<img src={night?background.dark:background.light} alt={alt}/>}
 <img className={loaded?"ready":"loading"} src={photo.url} referrerPolicy="no-referrer" alt={alt} decoding="async" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)}/>
 <ReportFlag kind="image" asset={loaded?photo.id:"scene:"+visual.fallback} where={{...example,item:example.chunk}} className="report-media-corner"/></figure>}
 {photo&&failed&&<ReportFlag kind="image" asset={photo.id} where={{...example,item:example.chunk}} unavailable label className="report-failed-media"/>}</div>;
}
// One visual per discovery, video first; a failed video or absent clip returns to a photo.
// Preview sources are selectable only through the explicit Studio preview prop.
export function LessonDiscoveryMedia({example,preview=false,onPlay}:{example:NativeExampleKey;preview?:boolean;onPlay?:()=>void}){
 const [failed,setFailed]=useState<string|null>(null),released=useReleasedNativeClips(example);
 if(!failed&&(nativeClipFor(example)||released.length))return <LessonNativeExample example={example} released={released} onOpen={onPlay} onUnavailable={asset=>setFailed(asset??"native:"+example.chunk)}/>;
 if(!failed&&preview&&referenceReviewClip(example))return <ReferenceVideoReview example={example} onOpen={onPlay} onUnavailable={asset=>setFailed(asset??"native:"+example.chunk)}/>;
 return <>{preview&&example.phase!=="island.greet"?<ApplicationScene id={sceneForPhase(example.phase)??"information"} reportContext={{...example,item:example.chunk}}/>:<GreetingDiscoveryPhoto example={example}/>} {failed&&<ReportFlag kind="video" asset={failed} where={{...example,item:example.chunk}} unavailable label className="report-failed-media"/>}</>;
}
