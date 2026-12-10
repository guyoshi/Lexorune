import {LessonPrompt,LessonExpression} from "./LessonPrompt";
import {PageHeader} from "./PageHeader";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {PhaseChecklist,StageCelebration} from "./StageFlow";
import {PronunciationPractice} from "./PronunciationPractice";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {comprehensionCue} from "./lib/learning-cues";
import {target} from "./lib/early-island";
import {gradeActivity} from "./lib/study/core";
import type {TargetLocale,StudyMode,EarlyActivity,CoreChunk} from "./lib/study/core";
import {compactGreetingPreviewRevision,greetingNaturalVariants,gradeCompactGreeting} from "./lib/worlds/island/greet-next";
import {resumeGreetingActivities} from "./lib/study/greeting-revision";
import {isCandidate,revisionNext,revisionPrompt,revisionApplications,revisionKnown,sendRevisionReceipt,emptyNavigation} from "./lib/study/revision-player";
import type {RevisionTransport,RevisionStatus,RevisionRun,RevisionReceipt,PendingReceipt,RevisionNavigation} from "./lib/study/revision-player";
import {phaseStepKey,readPhaseSteps,savePhaseSteps} from "./lib/phase-steps";
import type {GuidedStep} from "./lib/phase-steps";

const steps:GuidedStep[]=["lesson","oral","create","challenge","retention"];
export function GreetingRevisionFlow({transport,variant,onExit,adventureId,previewClock,onSimulateDay,onPass,onActive,previewNavigation,onPreviewNavigation}:{transport:RevisionTransport;variant:TargetLocale;onExit:()=>void;adventureId?:string;previewClock?:()=>number;onSimulateDay?:()=>void;onPass?:()=>void;onActive?:(active:boolean)=>void;previewNavigation?:RevisionNavigation;onPreviewNavigation?:(value:RevisionNavigation)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [status,setStatus]=useState<RevisionStatus|null>(null),[run,setRun]=useState<RevisionRun|null>(null),[done,setDone]=useState<RevisionNavigation>(previewNavigation??emptyNavigation),[busy,setBusy]=useState(true),[error,setError]=useState(false),[reload,setReload]=useState(0),[celebrate,setCelebrate]=useState(false),[known,setKnown]=useState<CoreChunk[]>([]),[finishedRun,setFinishedRun]=useState<RevisionRun|null>(null);
 const [oralRecorded,setOralRecorded]=useState(false);
 const [recordedStep,setRecordedStep]=useState<string|null>(null);
 const [answer,setAnswer]=useState(""),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[feedback,setFeedback]=useState<{activity:EarlyActivity;receipt:RevisionReceipt}|null>(null);
 const pending=useRef<PendingReceipt|null>(null),lock=useRef(false),player=useRef(createCourseAudioPlayer());
 const practiceId=status?.runs.find(r=>isCandidate(r)&&r.mode==="practice"&&r.completed_at)?.id;
 const navigationKey=adventureId&&practiceId?phaseStepKey(adventureId,variant,"island.greet.candidate",practiceId):null;
 useEffect(()=>{let alive=true;setBusy(true);setError(false);void transport.status().then(s=>{if(alive)setStatus(s);}).catch(()=>{if(alive)setError(true);}).finally(()=>{if(alive)setBusy(false);});return()=>{alive=false;player.current.stop();};},[transport,reload]);
 useEffect(()=>{if(navigationKey)setDone(readPhaseSteps(navigationKey));},[navigationKey]);
 useEffect(()=>{let alive=true;const p=status?.runs.find(r=>r.id===practiceId);if(!p){setKnown([]);return;}void transport.get(p).then(d=>{if(alive)setKnown(revisionKnown(d));}).catch(()=>{});return()=>{alive=false;};},[transport,practiceId]);
 const next=status?revisionNext(status,done,previewClock?.()??Date.now()):"lesson";
 useEffect(()=>{onActive?.(!!run&&!run.completed_at&&!busy&&!feedback||!!status&&!run&&!busy&&["oral","create"].includes(next));return()=>onActive?.(false);},[run?.id,run?.completed_at,busy,feedback,status,next,onActive]);
 const apps=revisionApplications(variant);
 const finished:GuidedStep[]=[...(practiceId?["lesson" as const]:[]),...(done.oral?["oral" as const]:[]),...(done.create?["create" as const]:[]),...(status?.revision_evidence?["challenge" as const]:[]),...(status?.revision_evidence?.retained_at?["retention" as const]:[])];
 const checklist=(current:GuidedStep)=><PhaseChecklist steps={steps} current={current} finished={finished}/>;
 const clear=()=>{player.current.stop();setAudio("idle");setAnswer("");setFeedback(null);pending.current=null;};
 const refresh=async()=>{const s=await transport.status();setStatus(s);return s;};
 async function start(mode:StudyMode){
  if(lock.current||busy)return;lock.current=true;setBusy(true);setError(false);setFinishedRun(null);
  try{const r=await transport.start(mode);resumeGreetingActivities(r);clear();setRun(r);}catch{setError(true);}finally{lock.current=false;setBusy(false);}
 }
 function mark(step:"oral"|"create"){const d={...done,[step]:true};setDone(d);onPreviewNavigation?.(d);if(navigationKey)savePhaseSteps(navigationKey,d);if(step==="create")setCelebrate(true);}
 const bank=run?resumeGreetingActivities(run):[],activity=feedback?.activity??(run?bank[run.cursor]:undefined),phrase=activity?target(activity.chunk,variant):"";
 const recordingStep=run?run.id+":"+run.cursor:null;
 const recordingReady=!!recordingStep&&recordedStep===recordingStep;
 async function submit(value:string){
  if(!run||!activity||lock.current||busy||feedback||activity.kind==="repeat"&&value==="continue"&&!recordingReady)return;
  const old=run,a=activity;lock.current=true;setBusy(true);setError(false);player.current.stop();
  const previous=pending.current,key=previous&&previous.run_id===old.id&&previous.ordinal===old.cursor?previous:{id:crypto.randomUUID(),run_id:old.id,ordinal:old.cursor,step_id:a.id,revision:old.content_revision};pending.current=key;
  try{const result=await sendRevisionReceipt(transport,old,key,value,previous===key);setRun(result.run);pending.current=null;if(old.mode==="practice"&&result.receipt.result!=="ungraded")setFeedback({activity:a,receipt:result.receipt});else clear();}catch{setError(true);}finally{lock.current=false;setBusy(false);}
 }
 async function finish(){
  if(!run?.completed_at||lock.current)return;lock.current=true;setBusy(true);setError(false);
  try{const completed=run;await refresh();clear();setRun(null);if(!isCandidate(completed)){setFinishedRun(null);return;}if(completed.mode!=="practice"){setFinishedRun(completed);if(completed.mode==="transfer"&&completed.passed)onPass?.();}}catch{setError(true);}finally{lock.current=false;setBusy(false);}
 }
 const failure=error?<p role="alert">{l("Não conseguimos carregar ou salvar. Tente novamente.","We could not load or save. Try again.")}</p>:null;
 const exit=<button className="secondary" disabled={busy} onClick={onExit}>{l("Voltar","Back")}</button>;
 if(!status)return <div className="practice">{busy?<p role="status">{l("Preparando a aula…","Preparing the lesson…")}</p>:<>{failure}<button onClick={()=>setReload(x=>x+1)}>{l("Tentar novamente","Retry")}</button></>}{exit}</div>;
 if(run?.completed_at&&!feedback)return <section className="practice">{checklist(run.mode==="practice"?"lesson":run.mode==="transfer"?"challenge":"retention")}<RuneCompanion say={run.mode==="practice"?l("Você concluiu a aula. Agora vamos aplicar o que aprendeu.","You've finished the lesson. Now use what you've learnt."):run.passed?l("Muito bem!","Well done!"):l("Vamos reforçar antes de tentar de novo.","Let's practise before trying again.")}/><button disabled={busy} onClick={()=>void finish()}>{l("Continuar","Continue")}</button>{failure}{exit}</section>;
 if(run&&activity){
  const a=activity,study=run.mode==="practice",ung=a.kind==="discover"||a.kind==="repeat",choices=a.kind==="choose"||a.kind==="listen"&&(audio==="played"||audio==="fallback"),instruction=a.kind==="discover"?l("Conheça a expressão.","Discover the phrase."):a.kind==="repeat"?l("Ouça e repita.","Listen and say it aloud."):a.kind==="listen"?audio==="fallback"?l("Leia e escolha o significado.","Read and choose the meaning."):l("Ouça e escolha o significado.","Listen and choose the meaning."):a.kind==="choose"?l("Escolha o que diria.","Choose what you would say."):l("Escreva no idioma estudado.","Write in the target language.");
  const lessonAudio=<button className="secondary audio-toggle compact-listen" type="button" aria-label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir","Listen")} disabled={busy} onClick={()=>{if(audio==="playing"){player.current.stop();setAudio("idle");}else player.current.play(phrase,variant,setAudio);}}><RuneIcon name={audio==="playing"?"pause":"sound"}/></button>;
  return <section className="practice mobile-lesson lesson-fit" data-feedback={!!feedback} data-kind={a.kind}>{checklist(study?"lesson":run.mode==="transfer"?"challenge":"retention")}<PageHeader title={l("Cumprimentos","Greetings")} onBack={onExit} disabled={busy}/><progress value={feedback?Math.max(0,run.cursor-1):run.cursor} max={run.total} aria-label={l("Progresso da prática","Practice progress")}/><LessonPrompt><p>{instruction}</p>{(a.kind==="choose"||a.kind==="recall"||a.kind==="discover"&&run.content_revision!==compactGreetingPreviewRevision)&&<p>{revisionPrompt(run,a,locale)}</p>}{study&&(ung||a.kind==="listen"&&audio==="fallback")&&<LessonExpression phrase={phrase} variant={variant} meaning={ung?comprehensionCue(a.chunk,variant,locale):undefined} audio={a.kind==="discover"?lessonAudio:undefined} notes={run.content_revision===compactGreetingPreviewRevision&&a.kind==="discover"&&greetingNaturalVariants(variant,a.chunk.id).length>0?<>{l("Também é comum:","Also common:")} <span lang={variant}>{greetingNaturalVariants(variant,a.chunk.id).join(" · ")}</span></>:undefined} nativeExample={a.kind==="discover"&&study&&!feedback?{phase:"island.greet",chunk:a.chunk.id,variant,phrase}:undefined} previewNative={!!previewClock} onNativeOpen={()=>{player.current.stop();setAudio("idle");}}/>}</LessonPrompt>
  {study&&["discover","listen"].includes(a.kind)&&!feedback&&<>{a.kind==="listen"&&lessonAudio}{a.kind==="listen"&&audio!=="played"&&audio!=="fallback"&&<button className="text-button" disabled={busy} onClick={()=>{player.current.stop();setAudio("fallback");}}>{l("Não posso ouvir agora","I can't listen now")}</button>}{audio==="fallback"&&<Tip>{l("Alternativa em texto, sem evidência de escuta.","Text alternative, not listening evidence.")}</Tip>}</>}
  {study&&a.kind==="repeat"&&!feedback&&<PronunciationPractice key={run.id+":"+run.cursor} phrase={phrase} variant={variant} itemId={a.chunk.id} disabled={busy} onRecordingReady={ready=>setRecordedStep(previous=>ready?recordingStep:previous===recordingStep?null:previous)} onBefore={()=>player.current.stop()}/>}
  {choices&&<div className="choices">{a.options.map(o=><button key={o.id} className={"choice "+(answer===o.id?"selected":"")+(feedback&&o.id===a.chunk.id?" feedback-correct":feedback&&answer===o.id?" feedback-incorrect":"")} aria-pressed={answer===o.id} disabled={busy||!!feedback} lang={a.kind==="choose"?variant:locale} onClick={()=>setAnswer(o.id)}>{a.kind==="choose"?target(o,variant):comprehensionCue(o,variant,locale)}</button>)}</div>}
  {a.kind==="recall"&&<input aria-label={l("Sua resposta","Your answer")} lang={variant} autoComplete="off" spellCheck={false} value={answer} maxLength={120} disabled={busy||!!feedback} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing&&!feedback&&answer.trim())void submit(answer);}}/>}
  {feedback?<><div className={"adaptive-feedback "+(feedback.receipt.feedback_note==="spelling"?"note":feedback.receipt.result)} role="status"><strong>{feedback.receipt.feedback_note==="spelling"?l("Correto com observação","Correct, with a note"):feedback.receipt.result==="correct"?l("Correto!","Correct!"):l("Vamos ajustar!","Let's adjust!")}</strong><p lang={variant}>{feedback.receipt.corrected_form??phrase}</p></div><button className="lesson-primary" onClick={clear}>{l("Continuar","Continue")}</button></>:ung?<>{a.kind==="repeat"&&!recordingReady&&<button type="button" className="text-button speech-skip-link" disabled={busy} onClick={()=>void submit("skip")}>{l("Não posso gravar agora","I can't record right now")}</button>}<button className="lesson-primary" disabled={busy||a.kind==="repeat"&&!recordingReady} onClick={()=>void submit("continue")}>{a.kind==="repeat"?l("Já pratiquei","I've practised"):l("Continuar","Continue")}</button></>:<button className="lesson-primary" disabled={busy||!answer.trim()||a.kind==="listen"&&audio!=="played"&&audio!=="fallback"} onClick={()=>void submit(answer)}>{study?l("Verificar","Check"):l("Continuar","Continue")}</button>}{failure}</section>;
 }
 if(finishedRun){const passed=finishedRun.passed===true;return <section className="practice">{checklist(finishedRun.mode==="retention"?"retention":"challenge")}<StageCelebration title={passed?l("Parabéns!","Congratulations!"):l("Mais uma tentativa?","One more try?")} objective={passed?l("Você respondeu a novas situações por escrito.","You responded to new situations in writing."):l("Reforce as expressões antes de tentar novamente.","Strengthen the phrases before trying again.")} items={[]} variant={variant} spelling={false} independent={passed} positive={passed}><button disabled={busy} onClick={()=>{if(passed)setFinishedRun(null);else void start("practice");}}>{passed?l("Continuar","Continue"):l("Reforçar a prática","Review practice")}</button>{exit}</StageCelebration></section>;}
 if(celebrate&&next==="challenge")return <section className="practice"><StageCelebration title={l("Aula concluída!","Lesson complete!")} objective={l("Cumprimentar e despedir-se em diferentes momentos do dia.","Greet and say goodbye at different times of day.")} items={known} variant={variant} spelling={false}><button onClick={()=>{setCelebrate(false);void start("transfer");}}>{l("Fazer desafio","Take challenge")}</button>{exit}</StageCelebration></section>;
 if(next==="oral")return <section className="practice">{checklist("oral")}<h2>{l("Na vida real","Real life")}</h2><RuneCompanion say={l(apps.oral.pt,apps.oral.en)}/><PronunciationPractice independent phrase={target(apps.oral.chunk,variant)} variant={variant} itemId={apps.oral.chunk.id} onRecordingReady={setOralRecorded}/>{!oralRecorded&&<button type="button" className="text-button speech-skip-link" onClick={()=>mark("oral")}>{l("Não posso gravar agora","I can\'t record right now")}</button>}<button disabled={!oralRecorded} onClick={()=>mark("oral")}>{l("Já tentei","I've tried")}</button>{exit}</section>;
 if(next==="create")return <section className="practice">{checklist("create")}<h2>{l("Crie frases","Make phrases")}</h2><Creation key={practiceId} variant={variant} compact={status.runs.some(r=>r.id===practiceId&&r.content_revision===compactGreetingPreviewRevision)} onDone={()=>mark("create")}/>{exit}</section>;
 const mode=next==="lesson"?"practice":next==="challenge"?"transfer":next==="retention"?"retention":null;
 const open=mode&&status.runs.some(r=>r.mode===mode&&!r.completed_at);
 return <section className="practice">{checklist(next==="waiting"||next==="complete"?"retention":next==="lesson"?"lesson":next==="challenge"?"challenge":"retention")}<h2>{l("Cumprimentos","Greetings")}</h2><RuneCompanion say={next==="waiting"?l("Desafio concluído! Volte daqui a 24 horas para lembrar as expressões sem ajuda.","Challenge complete! Return after 24 hours to recall the phrases unaided."):next==="complete"?l("Revisão concluída. Continue a aventura!","Review complete. Continue your adventure!"):next==="challenge"?l("Agora responda em novas situações, sem modelos.","Now respond to new situations without examples."):next==="retention"?l("Vamos descobrir o que ficou na memória.","Let's see what you remember."):l("Vamos aprender a cumprimentar e despedir-se.","Let's learn to greet and say goodbye.")}/>
 {mode&&<button disabled={busy||!status.enabled&&!open} onClick={()=>void start(mode)}>{open?l("Continuar de onde parei","Resume"):mode==="practice"?l("Iniciar missão","Start mission"):mode==="transfer"?l("Fazer desafio","Take challenge"):l("Revisão de 24h","24-hour review")}</button>}
 {next==="waiting"&&onSimulateDay&&<button className="secondary" onClick={()=>{onSimulateDay();setReload(x=>x+1);}}>{l("Simular 24h (apenas teste)","Simulate 24h (test only)")}</button>}
 {failure}{exit}</section>;
}
function Creation({variant,onDone,compact=false}:{variant:TargetLocale;onDone:()=>void;compact?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,exercises=revisionApplications(variant).create;
 const [i,setI]=useState(0),[answer,setAnswer]=useState(""),[result,setResult]=useState<"correct"|"incorrect"|null>(null),[spelling,setSpelling]=useState(false);
 const e=exercises[i];const check=()=>{const a:EarlyActivity={id:"creation",kind:"recall",chunk:e.chunk,options:[]};const graded=compact?gradeCompactGreeting(a,variant,answer):{result:gradeActivity(a,variant,answer)};setSpelling("feedback_note" in graded&&graded.feedback_note==="spelling");setResult(graded.result==="correct"?"correct":"incorrect");};
 return <><RuneCompanion say={l(e.pt,e.en)}/><p className="hint">{i+1}/{exercises.length}</p><input aria-label={l("Sua resposta","Your answer")} value={answer} lang={variant} autoComplete="off" spellCheck={false} maxLength={120} disabled={!!result} onChange={ev=>setAnswer(ev.target.value)}/>{result?<><div role="status"><p>{result==="correct"?l("Correto!","Correct!"):l("Compare com uma resposta possível.","Compare with one possible answer.")}</p><p lang={variant}>{target(e.chunk,variant)}</p></div><button onClick={()=>{if(i+1===exercises.length)onDone();else{setI(i+1);setResult(null);setAnswer("");}}}>{l("Continuar","Continue")}</button></>:<button disabled={!answer.trim()} onClick={check}>{l("Verificar","Check")}</button>}<Tip>{l("Prática guiada. Não vale como aprovação do desafio.","Guided practice. This does not pass the challenge.")}</Tip></>;
}
