import {LessonDiscoveryMedia} from "./LessonDiscoveryMedia";
import type {NativeExampleKey} from "./lib/native-examples";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {Tip} from "./Tip";
import {ContentReportScope,ReportFlag} from "./ReportFlag";
import {authoredExerciseAsset} from "./lib/content-report";
import type {ContentReportContext} from "./lib/content-report";
import {Children,Fragment,isValidElement,useContext} from "react";
import {RuneCompanion} from "./RuneCompanion";
import {partitionLessonPrompt} from "./lib/lesson-prompt-layout";
import "./lesson-guidance.css";

// Only the instruction sits beside Lexo. Never put scenes, models, passages or controls inside the narrow bubble.
type PromptChild={key:string;node:ReactNode};
function flattenPrompt(children:ReactNode,path="prompt"):PromptChild[]{
 const nodes:PromptChild[]=[];
 Children.forEach(children,(node,index)=>{
  if(node===null||node===undefined||typeof node==="boolean")return;
  const key=path+":"+(isValidElement(node)&&node.key!==null?String(node.key):index);
  if(isValidElement<{children?:ReactNode}>(node)&&node.type===Fragment)nodes.push(...flattenPrompt(node.props.children,key));
  else nodes.push({key,node});
 });
 return nodes;
}
function isInstruction({node}:PromptChild){
 return typeof node==="string"?!!node.trim():isValidElement<{className?:string;role?:string}>(node)&&node.type==="p"&&!node.props.className&&!node.props.role;
}
function renderPrompt(nodes:readonly PromptChild[]){return nodes.map(({key,node})=><Fragment key={key}>{node}</Fragment>);}
export function LessonPrompt({children,mood="guide",report}:{children:ReactNode;mood?:"guide"|"correct"|"encourage";report?:ContentReportContext}){
 const inherited=useContext(ContentReportScope),where=report??inherited;
 const {instruction,body}=partitionLessonPrompt(flattenPrompt(children),isInstruction);
 return <ContentReportScope.Provider value={where}><section className="lesson-prompt">{(instruction.length>0||report)&&<header className="lesson-mentor">{instruction.length>0&&<RuneCompanion mood={mood} showName={false}>{renderPrompt(instruction)}</RuneCompanion>}{report&&<ReportFlag kind="exercise" asset={authoredExerciseAsset(report)} className="report-exercise-flag"/>}</header>}<div className="lesson-prompt-body">{renderPrompt(body)}</div></section></ContentReportScope.Provider>;
}
export function LessonExpression({phrase,variant,meaning,audio,notes,nativeExample,onNativeOpen,previewNative=false}:{phrase:string;variant:string;meaning?:string;audio?:ReactNode;notes?:ReactNode;nativeExample?:NativeExampleKey;onNativeOpen?:()=>void;previewNative?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB";
 return <><div className="lesson-expression"><div className="lesson-expression-meta"><small>{en?"Expression":"Expressão"}</small>{notes&&<Tip kind="info" label={en?"About this expression":"Sobre esta expressão"}>{notes}</Tip>}</div><p className="phrase" lang={variant}>{phrase}</p>{meaning&&<p className="lesson-translation">{meaning}</p>}{audio&&<div className="lesson-expression-audio" onClickCapture={e=>e.currentTarget.closest(".lesson-prompt-body")?.querySelectorAll("video").forEach(v=>v.pause())}>{audio}</div>}</div>{nativeExample&&<LessonDiscoveryMedia key={nativeExample.phase+":"+nativeExample.chunk+":"+nativeExample.variant+":"+nativeExample.phrase} example={nativeExample} onPlay={onNativeOpen} preview={previewNative}/>}</>;
}
