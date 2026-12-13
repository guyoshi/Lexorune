import {useState} from "react";
import {useUi} from "./lib/i18n";
import {IslandReferenceDialogue} from "./IslandReferenceDialogue";
import {cumulativeConversationChoices} from "./lib/worlds/island/reference-dialogues";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
// Same conversation model as lessons; local optional rehearsal, never an NPC fact or AI write.
export function CumulativeConversation({variant,known,approvedPhases,speaker,onExit}:{variant:TargetLocale;known:readonly string[];approvedPhases?:readonly string[];speaker:string;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,[choice,setChoice]=useState<string|null>(null);
 const choices=cumulativeConversationChoices(variant,new Set(known),approvedPhases);
 const [started,setStarted]=useState(false),selected=started?choices.find(c=>c.id===choice):undefined;
 return <section className="practice"><h3>{l("Converse com","Talk with")} {speaker}</h3>{selected?<IslandReferenceDialogue key={selected.id} lessonId={selected.id} variant={variant} knownItems={known} speakerName={speaker} onDone={onExit}/>:<><p className="hint">{l("Pratique o que já aprendeu, sem IA e sem alterar sua avaliação.","Practise what you have learnt, without AI or changing your assessment.")}</p>{choices.length?<><label>{l("Situação","Situation")}<select value={choice??choices.at(-1)!.id} onChange={e=>setChoice(e.target.value)}>{choices.map(c=><option key={c.id} value={c.id}>{support(c.title,locale)}</option>)}</select></label><button onClick={()=>{setChoice(choice??choices.at(-1)!.id);setStarted(true);}}>{l("Começar","Start")}</button></>:<p>{l("Aprenda algumas expressões antes de praticar.","Learn some phrases before practising.")}</p>}</>}<button type="button" className="secondary" onClick={onExit}>{l("Voltar","Back")}</button></section>;
}
