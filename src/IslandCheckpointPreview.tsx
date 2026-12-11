import {useEffect,useMemo,useRef,useState} from "react";
import type {TargetLocale} from "./lib/study/core";
import {normaliseStudyAnswer,support} from "./lib/study/core";
import {guardianReference,readingReference} from "./lib/worlds/island/reference-checkpoints";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {ApplicationScene} from "./ApplicationScene";
import {IslandGuardianCinematic} from "./IslandGuardianCinematic";
import {GreetingSpeechCheck} from "./GreetingSpeechCheck";
import {GuardianIntentSpeech} from "./GuardianIntentSpeech";
import {gradeGuardianIntent} from "../supabase/functions/_shared/guardian-intent";
import {useUi} from "./lib/i18n";
import {target} from "./lib/early-island";
type Result={phase:string;modality:string;correct:boolean|null;audioTurn?:boolean};
export function IslandCheckpointPreview({variant}:{variant:TargetLocale}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [mode,setMode]=useState<"reading"|"guardian"|null>(null),[form,setForm]=useState(0),[index,setIndex]=useState(0),[value,setValue]=useState(""),[results,setResults]=useState<Result[]>([]),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false);
 const [cinematic,setCinematic]=useState<"arrival"|"rescue"|null>(null);
 const tasks=useMemo(()=>mode==="guardian"?guardianReference(form,variant):readingReference(form,variant),[mode,form,variant]);
 const task=tasks[index],es=variant.startsWith("es");
 useEffect(()=>()=>player.current.stop(),[]);
 useEffect(()=>{player.current.stop();setMode(null);setCinematic(null);setIndex(0);setResults([]);setValue("");setAudio("idle");locked.current=false;},[variant]);
 useEffect(()=>{locked.current=false;},[index,mode,form]);
 const start=(m:"reading"|"guardian")=>{player.current.stop();setMode(m);setIndex(0);setValue("");setResults([]);setAudio("idle");locked.current=false;};
 const advance=(correct:boolean|null,modality=task.modality)=>{if(locked.current)return;locked.current=true;player.current.stop();setResults(r=>[...r,{phase:task.phase,modality,correct,audioTurn:!!task.interaction&&audio==="played"}]);setValue("");setAudio("idle");setIndex(i=>i+1);};
 const aliases=task?(es?task.chunk.aliasesEs:task.chunk.aliasesEn):[];
 const listenPhrases=task?.audioSequence?.map(c=>es?c.es:c.en)??(task?[target(task.chunk,variant)]:[]);
 function playListening(){setAudio("playing");const next=(i:number)=>player.current.play(listenPhrases[i],variant,state=>{if(state==="played"&&i+1<listenPhrases.length)next(i+1);else setAudio(state);});if(listenPhrases.length)next(0);}
 const count=results.filter(r=>r.correct===true).length,graded=results.filter(r=>r.correct!==null).length;
 if(cinematic)return <IslandGuardianCinematic key={variant+":"+cinematic} variant={variant} kind={cinematic} onDone={()=>{const was=cinematic;setCinematic(null);if(was==="arrival")start("guardian");}}/>;
 return <div className="studio-card"><h4>{l("Leitura e guardião do porto","Reading and harbour guardian")}</h4>
 <p className="hint">{l("Prévia independente. Não desbloqueia fases nem grava evidência na conta.","Independent preview. Does not unlock phases or save account evidence.")}</p>
 {!mode?<><label>{l("Versão","Form")}<select value={form} onChange={e=>setForm(Number(e.target.value))}><option value={0}>A</option><option value={1}>B</option><option value={2}>C</option><option value={3}>D</option></select></label><button onClick={()=>start("reading")}>{l("Praticar leitura","Practise reading")}</button><button className="secondary" onClick={()=>setCinematic("arrival")}>{l("Testar guardião","Test guardian")}</button><button type="button" className="secondary" onClick={()=>setCinematic("rescue")}>{l("Simular resgate e próximo mundo","Simulate rescue and next world")}</button></>:task?<div>
 <p>{index+1}/{tasks.length}</p><ApplicationScene id={mode==="guardian"&&["map","help","walk"].includes(task.scene)?"street":task.scene}/>
 {task.passage&&<blockquote lang={variant} style={{whiteSpace:"pre-line"}}>{es?task.passage.es:task.passage.en}</blockquote>}
 <p>{task.interaction?support(task.interaction.cue,locale):task.question?(es?task.question.es:task.question.en):support(task.prompt,locale)}</p>
 {task.modality==="listening"?<><button onClick={playListening} disabled={audio==="playing"}>{l("Ouvir","Listen")}</button>{audio!=="played"&&audio!=="fallback"&&<button className="text-button" onClick={()=>{player.current.stop();setAudio("fallback");}}>{l("Não posso ouvir agora","I can’t listen now")}</button>}{audio==="fallback"?<p>{l("Áudio indisponível. Esta resposta contará apenas como leitura.","Audio unavailable. This answer counts as reading only.")} <strong lang={variant}>{listenPhrases.join(" ")}</strong></p>:null}{(audio==="played"||audio==="fallback")&&task.options?.map(o=><button className="secondary" key={o.id} aria-label={task.visualChoices?.[o.id]??support(o.meaning,locale)} onClick={()=>advance(o.id===task.chunk.id,audio==="fallback"?"reading":"listening")}>{task.visualChoices?.[o.id]??support(o.meaning,locale)}</button>)}</>:task.modality==="speaking"?<>{task.interaction&&<><button type="button" onClick={()=>player.current.play(es?task.interaction!.audio.es:task.interaction!.audio.en,variant,setAudio)} disabled={audio==="playing"}>{audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir interlocutor","Listen to speaker")}</button>{audio==="fallback"&&<p role="status">{l("Áudio indisponível. A resposta não comprovará interação oral.","Audio unavailable. The answer will not establish spoken interaction.")} <strong lang={variant}>{es?task.interaction.audio.es:task.interaction.audio.en}</strong></p>}</>}{(!task.interaction||audio==="played"||audio==="fallback")&&<GreetingSpeechCheck key={task.id} variant={variant} aliases={aliases} onBefore={()=>player.current.stop()} onAnswer={a=>advance(a==="speech:unknown"?false:true)} evaluate={mode==="guardian"?(text)=>gradeGuardianIntent(form,index,variant,text)==="correct":undefined}/>} {mode==="guardian"&&task.interaction&&audio==="played"&&<GuardianIntentSpeech key={"hybrid:"+task.id} variant={variant} form={form} ordinal={index} onBefore={()=>player.current.stop()} onResult={r=>{if(r!=="uncertain")advance(r==="correct");}}/>}<button className="secondary" onClick={()=>advance(null)}>{l("Continuar sem avaliar fala","Continue without speech assessment")}</button></>:<form onSubmit={e=>{e.preventDefault();advance(aliases.some(a=>normaliseStudyAnswer(a)===normaliseStudyAnswer(value)));}}><input aria-label={l("Sua resposta","Your answer")} lang={variant} value={value} onChange={e=>setValue(e.target.value)} autoComplete="off"/><button disabled={!value.trim()}>{l("Responder","Answer")}</button></form>}
 <button className="text-button" onClick={()=>{player.current.stop();setMode(null);}}>{l("Sair da prévia","Leave preview")}</button></div>:<><p>{l("Respostas verificadas","Checked answers")}: {count}/{graded} · {l("Sem avaliação","Unassessed")}: {results.length-graded}</p>{["reading","listening","speaking","writing"].map(m=>{const rows=results.filter(r=>r.modality===m);return rows.length?<p key={m}>{({reading:l("Leitura","Reading"),listening:l("Escuta","Listening"),speaking:l("Fala","Speaking"),writing:l("Escrita","Writing")})[m]}: {rows.filter(r=>r.correct===true).length}/{rows.filter(r=>r.correct!==null).length} ({rows.filter(r=>r.correct===null).length} {l("sem nota","ungraded")})</p>:null;})}{mode==="guardian"&&<p>{l("Interações por áudio verificadas","Checked audio interactions")}: {results.filter(r=>r.audioTurn&&r.correct===true).length}/{tasks.filter(t=>t.interaction).length}</p>}<p>{l("Revisar","Review")}: {[...new Set(results.filter(r=>r.correct===false).map(r=>r.phase))].join(", ")||l("Nenhum erro verificado","No checked errors")}</p><button onClick={()=>setMode(null)}>{l("Voltar","Back")}</button></>}
 </div>;
}
