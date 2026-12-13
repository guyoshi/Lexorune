import {ExerciseAnswer} from "./ExerciseControls";
import {useState} from "react";
import {ApplicationScene} from "./ApplicationScene";
import {compositionFor,checkComposition,compositionPattern} from "./lib/worlds/island/reference-compositions";
import {dialogueChunk} from "./lib/worlds/island/reference-dialogues";
import {referenceScene} from "./lib/worlds/island/reference-lessons";
import {target} from "./lib/early-island";
import {Tip} from "./Tip";
import {LessonFeedback} from "./LessonFeedback";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
export function IslandReferenceCreation({lessonId,variant,onDone}:{lessonId:string;variant:TargetLocale;onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,spec=compositionFor(lessonId);
 const [answer,setAnswer]=useState(""),[result,setResult]=useState<boolean|null>(null);
 const lines=answer.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 const a=spec.first[0],b=spec.second.find(k=>!spec.distinct||k!==a)??spec.second[0];
 const pattern=compositionPattern(lessonId,variant);
 return <><ApplicationScene id={lessonId==="island.greet"?"information":referenceScene(lessonId,"retention")}/><p>{support(spec.cue,locale)}</p><p className="hint">{l("Uma fala por linha, sem modelo.","One utterance per line, without a model.")}</p>{pattern&&result===null&&<Tip>{l("Você pode trocar o objeto por outra palavra que já aprendeu:","You can substitute another word you have already learnt:")} <span lang={variant}>{pattern}</span></Tip>}<ExerciseAnswer multiline rows={3} label={l("Sua resposta","Your answer")} lang={variant} maxLength={240} disabled={result!==null} value={answer} onChange={setAnswer}/>
 {result===null?<button disabled={lines.length!==2} onClick={()=>setResult(checkComposition(lessonId,variant,lines))}>{l("Verificar","Check")}</button>:<><LessonFeedback kind={result?"correct":"unassessed"} title={result?l("Combinação reconhecida!","Combination recognised!"):l("Não conseguimos confirmar automaticamente. Uma resposta diferente pode ser válida.","We could not confirm this automatically. A different answer may be valid.")} variant={variant}><p lang={variant}>{target(dialogueChunk(a,variant),variant)}<br/>{target(dialogueChunk(b,variant),variant)}</p></LessonFeedback>{!result&&<button className="secondary" onClick={()=>setResult(null)}>{l("Tentar novamente","Try again")}</button>}<button onClick={onDone}>{l("Continuar","Continue")}</button></>}</>;
}
