import {SpeechTranscript} from "./SpeechTranscript";
import {Tip} from "./Tip";
import {SilentPause,useSilent} from "./SilentMode";
import {isSilent} from "./lib/silent-mode";
import {useEffect,useRef,useState} from "react";
import {ExerciseChoices} from "./ExerciseControls";
import {RuneIcon} from "./RuneIcon";
import {RuneCompanion} from "./RuneCompanion";
import type {ComponentProps} from "react";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale,Bilingual} from "./lib/study/core";
import {support} from "./lib/study/core";
import type {SituationalCue} from "./lib/situational-context";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {GuardianIntentSpeech} from "./GuardianIntentSpeech";
import {RoundAudioButton} from "./RoundAudioButton";
import {ApplicationScene} from "./ApplicationScene";
import {SituationalContextCue} from "./SituationalContextCue";
import {PageHeader} from "./PageHeader";
type Modality="speaking"|"listening"|"reading"|"writing";
type Task={ordinal:number;modality:Modality;scene:ComponentProps<typeof ApplicationScene>["id"]|null;cue:SituationalCue|null;prompt:Bilingual|null;passage:string|null;options:Bilingual[]};
export type PhaseBetaStatus={state:"ready"|"task"|"passed"|"finished"|"adult_only"|"unavailable"|"preparation_required"|"recorded"|"retry";mode?:"transfer"|"retention";run?:string;total?:number;task?:Task;results?:{ordinal:number;modality:Modality;result:"correct"|"incorrect"|"unassessed";lesson:string}[];phrase?:string;reason?:string;transcript?:string};
export async function phaseBetaCall(adventure:string,phase:string,body:Record<string,unknown>|FormData):Promise<PhaseBetaStatus>{
 if(!supabase)throw Error("offline");
 if(body instanceof FormData){body.set("adventure",adventure);body.set("phase",phase);}
 const r=await supabase.functions.invoke("island-phase-beta",{body:body instanceof FormData?body:{...body,adventure,phase}});
 if(r.error||!r.data)throw Error("request");return r.data;
}
export function OfficialPhaseChallenge({adventure,phase,onExit,onAdvance,onReinforce,autoRetry=false}:{adventure:Adventure;phase:string;onExit:()=>void;onAdvance:()=>void;onReinforce?:(lesson:string)=>void;autoRetry?:boolean}){
 const silent=useSilent(adventure);
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [heard,setHeard]=useState<Record<number,string>>({}),[status,setStatus]=useState<PhaseBetaStatus|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[uncertain,setUncertain]=useState<string|false>(false),[retryTranscript,setRetryTranscript]=useState<string|null>(null),[answer,setAnswer]=useState(""),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const player=useRef(createCourseAudioPlayer()),live=useRef(false),lock=useRef(false),epoch=useRef(0);
 const api=(body:Record<string,unknown>|FormData)=>phaseBetaCall(adventure.id,phase,body);
 function stop(){epoch.current++;player.current.stop();}
 function apply(s:PhaseBetaStatus){if(!live.current)return;stop();setStatus(s);setAnswer("");setAudio("idle");setUncertain(false);setRetryTranscript(null);}
 useEffect(()=>{live.current=true;setStatus(null);void api({action:"status"}).then(async s=>{if(autoRetry&&s.state==="finished"){apply(await api({action:"start"}));return;}apply(s);}).catch(()=>{if(live.current)setError(true);});return()=>{live.current=false;stop();};},[adventure.id,phase,variant]);
 useEffect(()=>{const hidden=()=>{if(document.hidden){stop();setAudio("idle");}};document.addEventListener("visibilitychange",hidden);return()=>document.removeEventListener("visibilitychange",hidden);},[]);
 async function request(action:"status"|"start"|"task"){
  if(lock.current)return;lock.current=true;setBusy(true);setError(false);setUncertain(false);setRetryTranscript(null);
  try{apply(await api({action,run:status?.run}));}catch{if(live.current)setError(true);}finally{lock.current=false;if(live.current)setBusy(false);}
 }
 async function refresh(run:string){const s=await api({action:"task",run});apply(s);return s;}
 async function listen(){
  if(!status?.run||!status.task||busy)return;if(audio==="playing"){stop();setAudio("idle");return;}
  stop();const id=epoch.current;setAudio("playing");setError(false);
  try{const r=await api({action:"audio",run:status.run,ordinal:status.task.ordinal});if(id!==epoch.current||!live.current)return;
   if(typeof r.phrase!=="string"||!r.phrase.trim())throw Error("audio");
   player.current.play(r.phrase,variant,s=>{if(id===epoch.current&&live.current)setAudio(s);});
  }catch{if(id===epoch.current&&live.current)setAudio("fallback");}
 }
 async function send(action:"text"|"skip"|"speech",value?:string|number|Blob):Promise<"recorded"|"retry">{
  const t=status?.task,run=status?.run;if(!t||!run||lock.current||t.modality==="speaking"&&isSilent(adventure)||action==="text"&&t.modality==="listening"&&audio!=="played")return "retry";
  lock.current=true;setBusy(true);setError(false);setUncertain(false);setRetryTranscript(null);
  try{
   let body:Record<string,unknown>|FormData={action,run,ordinal:t.ordinal,answer:value};
   if(action==="speech"){if(!(value instanceof Blob))return "retry";const f=new FormData();f.set("action","speech");f.set("run",run);f.set("ordinal",String(t.ordinal));f.set("request",crypto.randomUUID());f.set("confirm","true");f.set("audio",value,"answer.wav");body=f;}
   const r=await api(body);if(r.state==="retry"){if(live.current){setUncertain(r.reason??"unconfirmed");setRetryTranscript(typeof r.transcript==="string"?r.transcript.slice(0,240):null);}return "retry";}
   if(r.state!=="recorded"){apply(r);return "retry";}
   if(typeof r.transcript==="string"&&r.transcript)setHeard(h=>({...h,[t.ordinal]:r.transcript as string}));
   await refresh(run);return "recorded";
  }catch{try{const recovered=await refresh(run);if(recovered.state==="passed"||recovered.state==="finished"||recovered.state==="task"&&recovered.run===run&&!!recovered.task&&recovered.task.ordinal>t.ordinal)return "recorded";}catch{}if(live.current)setError(true);return "retry";}
  finally{lock.current=false;if(live.current)setBusy(false);}
 }
 const autoStarted=useRef(false);
 // O desafio começa sozinho quando está pronto: sem clique extra em "Iniciar".
 useEffect(()=>{if(status?.state==="ready"&&!busy&&!autoStarted.current){autoStarted.current=true;void request("start");}if(status?.state!=="ready")autoStarted.current=false;},[status?.state,busy]);
 const retryMessage=uncertain?(uncertain==="no_speech"?l("Não ouvimos sua voz. Chegue mais perto do microfone.","We did not hear your voice. Move closer to the microphone."):uncertain==="provider_unavailable"?l("O serviço de voz está ocupado. Tente em instantes.","The voice service is busy. Try again in a moment."):uncertain==="language_uncertain"?l("Não consegui reconhecer a frase no idioma que você está aprendendo.","I could not reliably recognise the phrase in the language you are learning."):uncertain==="audio_uncertain"?l("A gravação foi recebida, mas o reconhecimento não foi seguro.","The recording arrived, but recognition was not reliable."):l("Não foi possível confirmar a fala.","Speech could not be confirmed."))+l(" Tente novamente, sem perder pontos."," Try again without losing points."):undefined;
 const task=status?.task,modalities:Modality[]=["speaking","listening","reading","writing"],names:Record<Modality,string>={speaking:l("Fala","Speaking"),listening:l("Escuta","Listening"),reading:l("Leitura","Reading"),writing:l("Escrita","Writing")};
 return <section className="practice official-guardian"><PageHeader title={status?.mode==="retention"?l("Revisão oficial da fase","Official stage review"):l("Desafio oficial da fase","Official stage challenge")} onBack={onExit} disabled={busy} actions={<Tip kind="info" label={l("Sobre o desafio","About the challenge")}>{l("Responda sem exemplos. Com 70% de acertos a fase é aprovada. No fim você vê o que acertou e pode reforçar o que errou.","Answer without examples. With 70% correct the stage is passed. At the end you see what you got right and can practise what you missed.")}</Tip>}/>
 {error&&<><p role="alert">{l("Não conseguimos confirmar o estado. Seu progresso permanece salvo.","Could not confirm the state. Your progress remains saved.")}</p><button className="secondary" disabled={busy} onClick={()=>void request(status?.run?"task":"status")}>{l("Retomar","Resume")}</button></>}
 {!status&&!error&&<p role="status">{l("Verificando…","Checking…")}</p>}
 {status?.state==="ready"&&error&&<button disabled={busy} onClick={()=>void request("start")}>{status.mode==="retention"?l("Iniciar revisão","Start review"):l("Iniciar desafio","Start challenge")}</button>}
 {status?.state==="preparation_required"&&<><p>{l("Conclua as aulas desta fase primeiro.","Complete this stage's lessons first.")}</p><button onClick={onExit}>{l("Voltar às aulas","Back to lessons")}</button></>}
 {status?.state==="adult_only"&&<p>{l("A avaliação online ainda está limitada a adultos.","Online assessment is currently limited to adults.")}</p>}
 {status?.state==="unavailable"&&<><p>{l("Avaliação oral temporariamente indisponível. Seu progresso está salvo.","Oral assessment temporarily unavailable. Your progress is saved.")}</p><button disabled={busy} onClick={()=>void request("status")}>{l("Verificar novamente","Check again")}</button></>}
 {(status?.state==="passed"||status?.state==="finished")&&<><h2>{status.state==="passed"?l("Fase aprovada!","Stage passed!"):l("Vamos reforçar?","Let's practise more?")}</h2>
 {(()=>{const rs=status.results??[],ok=rs.filter(r=>r.result==="correct").length,need=Math.ceil(rs.length*0.7);return rs.length>0?<p className="official-score" role="status"><strong>{ok}/{rs.length}</strong> · {status.state==="passed"?l("aprovado","passed"):l(`faltaram ${Math.max(0,need-ok)} para aprovar (mínimo ${need})`,`${Math.max(0,need-ok)} short of passing (minimum ${need})`)}</p>:null;})()}
 {(()=>{const icons:Record<Modality,string>={speaking:"mic",listening:"sound",reading:"book",writing:"edit"},rate=(m:Modality)=>{const rows=(status.results??[]).filter(r=>r.modality===m);return rows.length?rows.filter(r=>r.result==="correct").length/rows.length:null;},scored=modalities.map(m=>({m,r:rate(m)})).filter((x):x is {m:Modality;r:number}=>x.r!==null),best=scored.length?scored.reduce((a,b)=>b.r>a.r?b:a):null,worst=scored.length?scored.reduce((a,b)=>b.r<a.r?b:a):null,spread=!!best&&!!worst&&best.r>worst.r;
 // O Lexo só comenta a melhor e a pior habilidade, e só quando há diferença entre elas.
 const say=spread&&best&&worst?l(`Você foi melhor em ${names[best.m].toLowerCase()}. Vale reforçar ${names[worst.m].toLowerCase()}.`,`You did best in ${names[best.m].toLowerCase()}. Worth practising ${names[worst.m].toLowerCase()}.`):status.state==="passed"?l("Muito bem! Você foi bem em tudo.","Well done! You did well across the board."):l("Vamos reforçar um pouco e tentar de novo.","Let's practise a little and try again.");
 return <><RuneCompanion say={say}/><div className="official-skills" role="list">{scored.map(x=><span role="listitem" className="official-skill" data-mark={spread&&best&&worst?(x.m===best.m?"best":x.m===worst.m?"worst":undefined):undefined} key={x.m}><RuneIcon name={icons[x.m]}/><span className="official-skill-name">{names[x.m]}</span></span>)}</div></>;})()}
 {(status.results??[]).length>0&&<details className="official-more"><summary>{l("Mais informações","More info")}</summary><ul>{(status.results??[]).map(r=><li key={r.ordinal} data-result={r.result}><RuneIcon name={r.result==="correct"?"check":"repeat"}/><span>{names[r.modality]}</span>{r.modality==="speaking"&&<SpeechTranscript text={heard[r.ordinal]} variant={variant}/>}</li>)}</ul></details>}
 {(()=>{const miss=(status.results??[]).find(r=>r.result!=="correct"&&r.lesson);return miss&&onReinforce?<button type="button" className="secondary" onClick={()=>onReinforce(miss.lesson)}>{l("Reforçar o que errei","Practise what I missed")}</button>:null;})()}
 {status.state==="passed"?<button onClick={onAdvance}>{l("Continuar aventura","Continue adventure")}</button>:<><p>{l("Reforce as competências não confirmadas antes de tentar novamente.","Revisit the unconfirmed skills before trying again.")}</p><button onClick={onExit}>{l("Voltar às aulas","Back to lessons")}</button><button className="secondary" disabled={busy} onClick={()=>void request("start")}>{l("Tentar novamente","Try again")}</button></>}</>}
 {status?.state==="task"&&task&&<><progress value={task.ordinal} max={status.total??1} aria-label={l("Progresso","Progress")}/><p>{task.ordinal+1}/{status.total} · {names[task.modality]}</p>
 {(task.modality==="speaking"||task.modality==="writing")&&<>{task.cue?<SituationalContextCue cue={task.cue}/>:task.scene?<ApplicationScene id={task.scene}/>:null}</>}{task.prompt&&<p>{support(task.prompt,locale)}</p>}
 {task.passage&&<p lang={variant} className="greeting-reading-text">{task.passage}</p>}
 {task.modality==="listening"&&<><RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir","Listen")} disabled={busy} onClick={()=>void listen()}/>{audio==="fallback"&&<p role="status">{l("Áudio indisponível. Tente novamente ou retome depois.","Audio unavailable. Try again or resume later.")}</p>}</>}
 {(task.modality==="reading"||task.modality==="listening")&&<ExerciseChoices key={status.run+":"+task.ordinal} options={task.options.map((o,i)=>({id:String(i),content:support(o,locale)}))} selected="" disabled={busy||task.modality==="listening"&&audio!=="played"&&audio!=="fallback"} onSelect={id=>void send("text",Number(id))}/>}
 {task.modality==="speaking"&&silent&&<SilentPause scope={adventure} onExit={onExit}/>}
 {task.modality==="speaking"&&!silent&&<GuardianIntentSpeech key={status.run+":"+task.ordinal} variant={variant} form={0} ordinal={0} officialSubmit={wav=>send("speech",wav)} officialRetryMessage={retryMessage} officialTranscript={retryTranscript} onBefore={()=>{stop();setUncertain(false);setRetryTranscript(null);}} onResult={()=>{}}/>}
 {task.modality==="writing"&&<><form onSubmit={e=>{e.preventDefault();if(answer.trim())void send("text",answer);}}><input aria-label={l("Sua resposta","Your answer")} lang={variant} autoComplete="off" maxLength={240} value={answer} disabled={busy} onChange={e=>setAnswer(e.target.value)}/><button disabled={busy||!answer.trim()}>{l("Responder","Answer")}</button></form>{uncertain&&<p role="alert">{l("Não reconhecemos essa resposta. Confira a grafia e os acentos, tente outra formulação ou toque em «Ainda não sei». Sem perder pontos.","We did not recognise that answer. Check spelling and accents, try another wording, or tap “I don't know yet”. No points lost.")}</p>}</>}

 {!(silent&&task.modality==="speaking")&&<button type="button" className="text-button" disabled={busy} onClick={()=>void send("skip")}>{l("Ainda não sei","I don't know yet")}</button>}
 <button type="button" className="text-button" disabled={busy} onClick={onExit}>{l("Retomar depois","Resume later")}</button></>}
 </section>;
}
