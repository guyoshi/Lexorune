import {useState} from "react";
import {useUi} from "./lib/i18n";
import {dialogueChunk} from "./lib/worlds/island/reference-dialogues";
import {target} from "./lib/early-island";
import type {TargetLocale} from "./lib/study/core";
import {LessonPrompt} from "./LessonPrompt";
import {Tip} from "./Tip";
import {ExerciseAnswer} from "./ExerciseControls";
export function RetellExercise({variant,onDone}:{variant:TargetLocale;onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[text,setText]=useState(""),[finished,setFinished]=useState(false);
 const phrases=["lost","need-help"].map(id=>target(dialogueChunk(id,variant),variant));
 return <><LessonPrompt><p>{l("Você se perdeu na cidade e precisou pedir ajuda. Conte a situação em duas falas no idioma estudado.","You got lost in town and needed help. Retell the situation in two utterances in the target language.")}</p><Tip>{l("Use expressões que você já aprendeu; pode haver outras respostas válidas.","Use phrases you have already learnt; other replies may be valid.")}</Tip></LessonPrompt><ExerciseAnswer multiline rows={3} maxLength={300} lang={variant} label={l("Seu relato","Your account")} value={text} disabled={finished} onChange={setText}/>
 {finished?<><p role="status">{l("Sem nota automática. Compare seu relato com um exemplo possível.","No automatic grade. Compare your account with one possible example.")}</p><p lang={variant}>{phrases.join(" ")}</p><button onClick={onDone}>{l("Continuar","Continue")}</button></>:<button disabled={!text.trim()} onClick={()=>setFinished(true)}>{l("Comparar com exemplo","Compare with example")}</button>}</>;
}
