import {useMemo} from "react";
import type {ReactNode} from "react";
import "./exercise-controls.css";
import {recordFunnel} from "./lib/funnel-events";
export type ExerciseOption={id:string;content:ReactNode;lang?:string;feedback?:"correct"|"incorrect"};
// One renderer for selecting an answer, whether it comes from Studio or a live lesson.
// Content, accepted answers and receipt transport stay with the lesson, not this UI.
// As alternativas mudam de posição a cada pergunta (estável enquanto a pergunta é a mesma); `ordered` mantém a ordem dada (ex.: sequências).
function shuffled<T extends {id:string}>(list:readonly T[]){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function ExerciseChoices({options,selected,onSelect,disabled=false,ordered=false}:{options:readonly ExerciseOption[];selected:string;onSelect:(id:string)=>void;disabled?:boolean;ordered?:boolean}){
 const signature=options.map(o=>o.id).join("|"),sorted=useMemo(()=>ordered||options.length<3?options:shuffled(options),[signature,ordered]);
 const byId=new Map(options.map(o=>[o.id,o])),shown=ordered||options.length<3?options:sorted.map(o=>byId.get(o.id)??o);
 return <div className="choices exercise-choices">{shown.map(o=><button type="button" key={o.id} className={"choice "+(selected===o.id?"selected":"")+(o.feedback?" feedback-"+o.feedback:"")} aria-pressed={selected===o.id} disabled={disabled} lang={o.lang} onClick={()=>{void recordFunnel("first_answer");onSelect(o.id);}}>{o.content}</button>)}</div>;
}
export function ExerciseAnswer({value,onChange,label,lang,disabled=false,maxLength=120,multiline=false,rows=2,onEnter}:{value:string;onChange:(value:string)=>void;label:string;lang:string;disabled?:boolean;maxLength?:number;multiline?:boolean;rows?:number;onEnter?:()=>void}){
 const props={className:"exercise-answer",value,lang,autoComplete:"off",spellCheck:false,maxLength,disabled,"aria-label":label};
 return multiline?<textarea {...props} rows={rows} onChange={e=>{void recordFunnel("first_answer");onChange(e.target.value);}}/>:<input {...props} onChange={e=>{void recordFunnel("first_answer");onChange(e.target.value);}} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing&&!disabled&&value.trim()&&onEnter){e.preventDefault();onEnter();}}}/>;
}
