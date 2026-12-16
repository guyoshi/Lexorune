import {ExerciseAnswer} from "./ExerciseControls";
import {useState} from "react";
import {ApplicationScene} from "./ApplicationScene";
import {compositionFor,checkComposition,compositionPattern,compositionAvailable} from "./lib/worlds/island/reference-compositions";
import {dialogueChunk} from "./lib/worlds/island/reference-dialogues";
import {referenceScene} from "./lib/worlds/island/reference-lessons";
import {target} from "./lib/early-island";
import {Tip} from "./Tip";
import {LessonFeedback} from "./LessonFeedback";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
export function IslandReferenceCreation({lessonId,variant,onDone,knownItems}:{lessonId:string;variant:TargetLocale;onDone:()=>void;knownItems?:readonly string[]}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,spec=compositionFor(lessonId);
 const [answer,setAnswer]=useState(""),[result,setResult]=useState<boolean|null>(null);
 const lines=answer.split(/\n+/).map(s=>s.trim()).filter(Boolean);
 const repertoire=knownItems?new Set(knownItems):undefined;
 const available=(key:string)=>!repertoire||repertoire.has(dialogueChunk(key,variant).id);
 const a=spec.first.find(k=>available(k)&&spec.second.some(j=>available(j)&&(!spec.distinct||k!==j)))??spec.first[0],b=spec.second.find(k=>available(k)&&(!spec.distinct||k!==a))??spec.second[0];
 const pattern=compositionPattern(lessonId,variant);
 if(repertoire&&!compositionAvailable(lessonId,variant,repertoire))return <><p role="status">{l("Ainda falta praticar uma expressão anterior para esta combinação. Esta tentativa não será avaliada.","An earlier phrase still needs practice before this combination. This attempt will not be assessed.")}</p><button onClick={onDone}>{l("Continuar","Continue")}</button></>;
 return <><ApplicationScene id={lessonId==="island.greet"?"information":referenceScene(lessonId,"retention")} reportContext={{phase:lessonId.split(".").slice(0,2).join("."),lesson:lessonId,item:"creation",variant}}/><p>{support(spec.cue,locale)}</p><p className="hint">{lessonId==="island.greet"?<>{l("Linha 1: cumprimentar.","Line 1: greet.")}<br/>{l("Linha 2: despedir-se.","Line 2: say goodbye.")}</>:l("Uma frase por linha.","One phrase per line.")}</p>{pattern&&result===null&&<Tip>{l("Você pode trocar o objeto por outra palavra que já aprendeu:","You can substitute another word you have already learnt:")} <span lang={variant}>{pattern}</span></Tip>}<ExerciseAnswer multiline rows={3} label={l("Sua resposta","Your answer")} lang={variant} maxLength={240} disabled={result!==null} value={answer} onChange={setAnswer}/>
 {result===null?<button disabled={lines.length!==2} onClick={()=>setResult(checkComposition(lessonId,variant,lines,repertoire))}>{l("Verificar","Check")}</button>:<><LessonFeedback kind={result?"correct":"unassessed"} title={result?l("Combinação reconhecida!","Combination recognised!"):l("Não conseguimos confirmar automaticamente. Uma resposta diferente pode ser válida.","We could not confirm this automatically. A different answer may be valid.")} variant={variant}><p lang={variant}>{target(dialogueChunk(a,variant),variant)}<br/>{target(dialogueChunk(b,variant),variant)}</p></LessonFeedback>{!result&&<button className="secondary" onClick={()=>setResult(null)}>{l("Tentar novamente","Try again")}</button>}<button onClick={onDone}>{l("Continuar","Continue")}</button></>}</>;
}
