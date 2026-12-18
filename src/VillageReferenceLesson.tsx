import {LocalStandardLesson} from "./LocalStandardLesson";
import {useRef,useState,useEffect} from "react";
import {useUi} from "./lib/i18n";
import {normaliseStudyAnswer,support} from "./lib/study/core";
import type {TargetLocale,EarlyActivity,EarlyPhase,StudyMode} from "./lib/study/core";
import {target} from "./lib/early-island";
import {villageReferenceActivities,villageReferencePrompt,villageConfusion,villageReferenceScene} from "./lib/worlds/village/reference-activities";
import {taughtDialogueIds} from "./lib/worlds/island/reference-dialogues";
import {requiresOverheard} from "./lib/worlds/island/overheard-dialogues";
import {LessonGuide} from "./LessonGuide";
import {LessonFeedback} from "./LessonFeedback";
import {IslandReferenceDialogue} from "./IslandReferenceDialogue";
import {IslandReferenceCreation} from "./IslandReferenceCreation";
import {OverheardDialogue} from "./OverheardDialogue";
import {ExpandedExercise} from "./ExpandedExercise";
import {expandedTasks} from "./lib/expanded-exercises";
import {ApplicationScene} from "./ApplicationScene";
import {Tip} from "./Tip";
import {PhaseChecklist} from "./StageFlow";
import {lessonSteps} from "./lib/phase-steps";

// Orchestrates the same exercise controls, teaching card, dialogue and creation
// as Greetings. Preview only: no account, receipt, FSRS or world authority.
type Stage="intro"|"practice"|"overheard"|"conversation"|"create"|"extra"|"celebrate"|"transfer"|"review"|"retention"|"done";
export function VillageReferenceLesson({phase,variant,onDone}:{phase:EarlyPhase;variant:TargetLocale;onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [stage,setStage]=useState<Stage>("intro"),[cursor,setCursor]=useState(0),[extra,setExtra]=useState(0);
 const seen=useRef(new Set<string>());
 const bank=stage==="practice"||stage==="transfer"||stage==="retention"?villageReferenceActivities(phase,variant,stage):[];
 // An isolated route assumes previous lessons for preview; all current units
 // must first pass through their discovery screens before dialogue/creation.
 const known=taughtDialogueIds(phase.id,variant);
 const candidates=expandedTasks(phase.id,variant,known).filter(t=>t.mode!=="blocked");
 const start=(next:Stage)=>{setCursor(0);setStage(next);};
 const next=()=>{if(cursor+1<bank.length)setCursor(i=>i+1);else start(stage==="practice"?(requiresOverheard(phase.id,variant)?"overheard":"conversation"):stage==="transfer"?"review":"done");};
 const a=bank[cursor];
 const discovered=new Set([...known].filter(id=>!phase.chunks.some(c=>c.id===id)));
 for(const step of bank.slice(0,cursor+1))if(step.kind==="discover")discovered.add(step.chunk.id);
 return <section className="practice guided-application" data-village-reference-stage={stage}>
 {["intro","practice","overheard","conversation","create","extra","celebrate"].includes(stage)&&<PhaseChecklist current={stage==="intro"||stage==="practice"?"lesson":stage==="overheard"||stage==="conversation"?"oral":stage==="celebrate"?null:"create"} finished={stage==="celebrate"?lessonSteps:stage==="create"||stage==="extra"?["lesson","oral"]:stage==="overheard"||stage==="conversation"?["lesson"]:[]}/>}
 <h3>{support(phase.title,locale)}</h3>
 {stage==="intro"?<><ApplicationScene id={villageReferenceScene(phase.id)} compact/><LessonGuide seen={seen.current} lineId={phase.id+".intro"} line={phase.objective}/><button onClick={()=>start("practice")}>{l("Começar aula","Start lesson")}</button></>:
 a?<><progress value={cursor} max={bank.length} aria-label={l("Progresso da prática","Practice progress")}/>{stage!=="practice"&&<strong>{stage==="transfer"?l("Desafio de prévia","Preview challenge"):l("Revisão simulada · 24h","Simulated review · 24h")}</strong>}<VillageReferenceStep key={a.id} a={a} phase={phase} mode={stage as StudyMode} variant={variant} known={discovered} onDone={next}/></>:
 stage==="overheard"?<OverheardDialogue variant={variant} lessonId={phase.id} known={known} required onDone={()=>start("conversation")}/>:
 stage==="conversation"?<><h4>{l("Na vida real","Real life")}</h4><IslandReferenceDialogue lessonId={phase.id} variant={variant} knownItems={[...known]} onDone={()=>start("create")}/></>:
 stage==="create"?<><h4>{l("Crie frases","Create sentences")}</h4><IslandReferenceCreation lessonId={phase.id} variant={variant} knownItems={[...known]} onDone={()=>start(candidates.length?"extra":"celebrate")}/></>:
 stage==="extra"?<><ExpandedExercise key={candidates[extra].id} task={candidates[extra]} variant={variant} lessonId={phase.id} onDone={()=>extra+1<candidates.length?setExtra(i=>i+1):start("celebrate")}/><button className="text-button" onClick={()=>start("celebrate")}>{l("Pular reforço opcional","Skip optional practice")}</button></>:
 stage==="celebrate"?<><LessonGuide seen={seen.current} lineId={phase.id+".practice"} line={{pt:"Prática concluída. Agora tente sem o modelo.",en:"Practice complete. Now try without the model."}} mood="encourage"/><button onClick={()=>start("transfer")}>{l("Iniciar desafio","Start challenge")}</button></>:
 stage==="review"?<><LessonFeedback kind="unassessed" variant={variant} title={l("Desafio de prévia concluído","Preview challenge complete")}>{l("Sem aprovação real. A revisão independente deve ocorrer depois de 24 horas; aqui pode simular esse momento.","No actual approval. Independent review is due after 24 hours; here you can simulate that point.")}</LessonFeedback><button onClick={()=>start("retention")}>{l("Simular revisão de 24h","Simulate 24-hour review")}</button><button className="secondary" onClick={onDone}>{l("Voltar ao mapa de prévia","Return to preview map")}</button></>:
 stage==="done"?<><LessonFeedback kind="unassessed" variant={variant} title={l("Prévia concluída","Preview complete")}>{l("As tentativas não gravam domínio, retenção ou aprovação.","Attempts do not record mastery, retention or approval.")}</LessonFeedback><button onClick={onDone}>{l("Voltar ao mapa de prévia","Return to preview map")}</button></>:null}
 </section>;
}
function VillageReferenceStep({a,phase,variant,mode,known,onDone}:{a:EarlyActivity;phase:EarlyPhase;variant:TargetLocale;mode:StudyMode;known:ReadonlySet<string>;onDone:()=>void}){
 const {locale}=useUi(),prompt=villageReferencePrompt(phase.id,a,variant,mode),help=villageConfusion(a.chunk,variant).feedback;
 return <LocalStandardLesson activity={a} mode={mode} variant={variant} lessonId={phase.id} prompt={<p>{support(prompt,locale)}</p>} help={support(help,locale)} known={known} onDone={onDone}/>;
}
