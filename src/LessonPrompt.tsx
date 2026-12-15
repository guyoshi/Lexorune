import {LessonDiscoveryMedia} from "./LessonDiscoveryMedia";
import type {NativeExampleKey} from "./lib/native-examples";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {Tip} from "./Tip";
import {ContentReportScope,ReportFlag} from "./ReportFlag";
import {authoredExerciseAsset} from "./lib/content-report";
import type {ContentReportContext} from "./lib/content-report";
import {useContext} from "react";

// A teaching card is not a map dialogue. Give the exercise the whole width.
export function LessonPrompt({children,mood="guide",report}:{children:ReactNode;mood?:"guide"|"correct"|"encourage";report?:ContentReportContext}){
 const inherited=useContext(ContentReportScope),where=report??inherited;
 const face=mood==="correct"?"thinking":mood==="encourage"?"excited":"happy";
 return <ContentReportScope.Provider value={where}><section className="lesson-prompt"><header className="lesson-mentor"><img src={"/mascot/lexo-head-"+face+".webp"} alt="" width={36} height={36} decoding="async" draggable={false} onError={e=>{if(!e.currentTarget.dataset.fallback){e.currentTarget.dataset.fallback="1";e.currentTarget.src="/mascot/lexo-head-128.webp";}}}/><strong>Lexo</strong>{report&&<ReportFlag kind="exercise" asset={authoredExerciseAsset(report)} className="report-exercise-flag"/>}</header><div className="lesson-prompt-body">{children}</div></section></ContentReportScope.Provider>;
}
export function LessonExpression({phrase,variant,meaning,audio,notes,nativeExample,onNativeOpen,previewNative=false}:{phrase:string;variant:string;meaning?:string;audio?:ReactNode;notes?:ReactNode;nativeExample?:NativeExampleKey;onNativeOpen?:()=>void;previewNative?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB";
 return <><div className="lesson-expression"><div className="lesson-expression-meta"><small>{en?"Expression":"Expressão"}</small>{notes&&<Tip kind="info" label={en?"About this expression":"Sobre esta expressão"}>{notes}</Tip>}</div><p className="phrase" lang={variant}>{phrase}</p>{meaning&&<p className="lesson-translation">{meaning}</p>}{audio&&<div className="lesson-expression-audio" onClickCapture={e=>e.currentTarget.closest(".lesson-prompt-body")?.querySelectorAll("video").forEach(v=>v.pause())}>{audio}</div>}</div>{nativeExample&&<LessonDiscoveryMedia key={nativeExample.phase+":"+nativeExample.chunk+":"+nativeExample.variant+":"+nativeExample.phrase} example={nativeExample} onPlay={onNativeOpen} preview={previewNative}/>}</>;
}
