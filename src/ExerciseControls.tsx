import type {ReactNode} from "react";
import "./exercise-controls.css";
export type ExerciseOption={id:string;content:ReactNode;lang?:string;feedback?:"correct"|"incorrect"};
// One renderer for selecting an answer, whether it comes from Studio or a live lesson.
// Content, accepted answers and receipt transport stay with the lesson, not this UI.
export function ExerciseChoices({options,selected,onSelect,disabled=false}:{options:readonly ExerciseOption[];selected:string;onSelect:(id:string)=>void;disabled?:boolean}){
 return <div className="choices exercise-choices">{options.map(o=><button type="button" key={o.id} className={"choice "+(selected===o.id?"selected":"")+(o.feedback?" feedback-"+o.feedback:"")} aria-pressed={selected===o.id} disabled={disabled} lang={o.lang} onClick={()=>onSelect(o.id)}>{o.content}</button>)}</div>;
}
export function ExerciseAnswer({value,onChange,label,lang,disabled=false,maxLength=120,multiline=false,rows=2,onEnter}:{value:string;onChange:(value:string)=>void;label:string;lang:string;disabled?:boolean;maxLength?:number;multiline?:boolean;rows?:number;onEnter?:()=>void}){
 const props={className:"exercise-answer",value,lang,autoComplete:"off",spellCheck:false,maxLength,disabled,"aria-label":label};
 return multiline?<textarea {...props} rows={rows} onChange={e=>onChange(e.target.value)}/>:<input {...props} onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing&&!disabled&&value.trim()&&onEnter){e.preventDefault();onEnter();}}}/>;
}
