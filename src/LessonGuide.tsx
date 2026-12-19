import {useEffect,useState} from "react";
import {FixedLexoVoice} from "./FixedLexoVoice";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {Bilingual} from "./lib/study/core";
import {reducedMotion} from "./lib/performance";
import "./lesson-guidance.css";
// First presentation per flow session. Resume is instant; no personal names or network generation.
export function LessonGuide({line,lineId,seen,instant=false,mood="guide"}:{line:Bilingual;lineId:string;seen:Set<string>;instant?:boolean;mood?:"guide"|"correct"|"encourage"}){
 const {locale}=useUi(),key=lineId+":"+locale;
 const [writing,setWriting]=useState(()=>!instant&&!seen.has(key)&&!reducedMotion());
 useEffect(()=>{seen.add(key);},[key,seen]);
 return <div className="lesson-guide" data-writing={writing}><RuneCompanion showName={false} say={support(line,locale)} mood={mood} action={<FixedLexoVoice line={line} onBefore={()=>setWriting(false)}/>} type={writing?{speed:24,onDone:()=>setWriting(false)}:undefined}/>{writing&&<button type="button" className="text-button lesson-guide-skip" onClick={()=>setWriting(false)}>{locale==="en-GB"?"Show full message":"Mostrar mensagem completa"}</button>}</div>;
}
