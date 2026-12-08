import {frequencyScaffold} from "./lib/frequency-scaffolds";
import {writingFeedback} from "./lib/writing-feedback";
import {comprehensionCue} from "./lib/learning-cues";
import {useEffect,useRef,useState} from "react";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import {createSpeechPlayer} from "./lib/speech";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {automaticAudioKind} from "./lib/auto-playback";
import {earlyPhases,makeActivities,gradeActivity,support,target,readingText,readingQuestion} from "./lib/early-island";
import type {TargetLocale,SupportLocale,EarlyPhase} from "./lib/early-island";
export function EarlyIslandLab(){
 const [locale,setLocale]=useState<TargetLocale>("en-GB"),[explanation,setExplanation]=useState<SupportLocale>("pt-BR"),[phaseIndex,setPhaseIndex]=useState(0);
 const pt=explanation==="pt-BR",l=(a:string,b:string)=>pt?a:b;
 return <main className="shell early-lab"><h1>Lexorune · {l("Laboratório de aulas","Lesson lab")}</h1><p className="hint">{l("Somente desenvolvimento. Sem conta, sem gravação de progresso e sem aprovação de domínio.","Development only. No account, progress storage or mastery approval.")}</p>
 <div className="lab-grid"><label>{l("Idioma estudado","Target language")}<select value={locale} onChange={e=>setLocale(e.target.value as TargetLocale)}><option value="en-GB">🇬🇧 English (UK)</option><option value="en-US">🇺🇸 English (US)</option><option value="es-ES">🇪🇸 Español (España)</option><option value="es-MX">🇲🇽 Español (México)</option></select></label><label>{l("Explicações","Explanations")}<select value={explanation} onChange={e=>setExplanation(e.target.value as SupportLocale)}><option value="pt-BR">Português</option><option value="en-GB">English</option></select></label></div>
 <label>{l("Fase","Stage")}<select value={phaseIndex} onChange={e=>setPhaseIndex(Number(e.target.value))}>{earlyPhases.map((p,i)=><option key={p.id} value={i}>{i+1}. {support(p.title,explanation)}</option>)}</select></label>
 <Lesson key={phaseIndex+locale+explanation} phase={earlyPhases[phaseIndex]} locale={locale} explanation={explanation}/></main>;
}
function Lesson({phase,locale,explanation}:{phase:EarlyPhase;locale:TargetLocale;explanation:SupportLocale}){
 const pt=explanation==="pt-BR",l=(a:string,b:string)=>pt?a:b,activities=makeActivities(phase);
 const [cursor,setCursor]=useState(0),[answer,setAnswer]=useState(""),[feedback,setFeedback]=useState<"correct"|"incorrect"|"note"|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[count,setCount]=useState(0),[correct,setCorrect]=useState(0),[listeningFallback,setListeningFallback]=useState(0);
 const speech=useRef(createSpeechPlayer());
 useEffect(()=>()=>{speech.current.stop();},[]);
 const a=activities[cursor];
 const cancelAuto=useAutoPlayback(a&&automaticAudioKind(a.kind)?String(cursor):null,!feedback,()=>{if(a)speech.current.play(target(a.chunk,locale),locale,state=>setAudio(state==="fallback"?"idle":state));},()=>{speech.current.stop();setAudio(state=>state==="playing"?"idle":state);});
 const next=()=>{cancelAuto();speech.current.stop();setAnswer("");setFeedback(null);setAudio("idle");setCursor(x=>x+1);};
 if(!a)return <><RuneCompanion mood="encourage"><p>{l("Prática concluída. Isso não comprova domínio.","Practice complete. This does not establish mastery.")}</p><p>{correct}/{count} {l("respostas corretas","correct answers")}</p><p>{listeningFallback} {l("alternativas em leitura (não escuta)","reading alternatives (not listening)")}</p></RuneCompanion><button onClick={()=>{setCursor(0);setAnswer("");setFeedback(null);setAudio("idle");setCount(0);setCorrect(0);setListeningFallback(0);}}>{l("Repetir","Practise again")}</button></>;
 const phrase=target(a.chunk,locale);
 const speak=()=>{cancelAuto();speech.current.play(phrase,locale,setAudio);};
 const pauseAudio=()=>{cancelAuto();speech.current.stop();setAudio("idle");};
 const useText=()=>{cancelAuto();speech.current.stop();setAudio("fallback");};
 const check=()=>{if(!answer.trim()||feedback)return;const result=gradeActivity(a,locale,answer);if(result==="ungraded")return;const minor=a.kind==="recall"&&result==="incorrect"&&writingFeedback(answer,locale.startsWith("es")?a.chunk.aliasesEs:a.chunk.aliasesEn,locale)==="note";setFeedback(minor?"note":result);setCount(x=>x+1);if(result==="correct")setCorrect(x=>x+1);if(a.kind==="listen"&&audio==="fallback")setListeningFallback(x=>x+1);};
 const instruction=a.kind==="discover"?l("Conheça a expressão.","Discover the phrase."):a.kind==="repeat"?l("Ouça e repita em voz alta.","Listen and say it aloud."):a.kind==="listen"?(audio==="fallback"?l("Leia e escolha o significado.","Read and choose the meaning."):l("Ouça e escolha o significado.","Listen and choose the meaning.")):a.kind==="choose"?l("Escolha o que diria.","Choose what you would say."):l("Escreva sem consultar o modelo.","Write without looking at the example.");
 return <section><h2>{support(phase.title,explanation)}</h2><p className="hint">{support(phase.objective,explanation)}</p><progress value={cursor} max={activities.length} aria-label={l("Progresso da prática","Practice progress")}/><RuneCompanion><p>{instruction}</p>{(a.kind==="choose"||a.kind==="recall")&&<><p>{support(a.chunk.context,explanation)}</p>{a.passage&&<><p lang={locale}>{readingText(a,locale)}</p><p lang={locale}>{readingQuestion(a,locale)}</p></>}</>}{(a.kind==="discover"||a.kind==="repeat"||a.kind==="listen"&&audio==="fallback")&&<p className="lab-phrase" lang={locale}>{phrase}</p>}{(a.kind==="discover"||a.kind==="repeat")&&<p>{comprehensionCue(a.chunk,locale,explanation)}</p>}{a.kind==="discover"&&frequencyScaffold(a.chunk,locale,explanation).map(x=><small key={x.form}><strong lang={locale}>{x.form}</strong> · {x.gloss}</small>)}</RuneCompanion>
 {["discover","repeat","listen"].includes(a.kind)&&<><button className="secondary icon-action" disabled={audio==="playing"||!!feedback} onClick={speak}><RuneIcon name="sound"/>{l("Ouvir","Listen")}</button>{audio==="playing"&&<><p role="status">{l("Reproduzindo…","Playing…")}</p><button className="text-button" onClick={pauseAudio}>{l("Parar áudio","Stop audio")}</button></>}{audio==="fallback"&&<p className="hint">{l("Sem áudio disponível. Prática em texto.","Audio unavailable. Text practice.")}</p>}</>}
 {a.kind==="listen"&&audio!=="played"&&audio!=="fallback"&&<button className="text-button" onClick={useText}>{l("Usar alternativa em texto","Use text alternative")}</button>}
 {a.kind==="discover"||a.kind==="repeat"?<><button onClick={next}>{a.kind==="repeat"?l("Já pratiquei","I've practised"):l("Continuar","Continue")}</button>{a.kind==="repeat"&&<p className="hint">{l("A fala não é avaliada automaticamente.","Speaking is not automatically assessed.")}</p>}</>:<>
 {(a.kind==="choose"||a.kind==="listen"&&(audio==="played"||audio==="fallback"))&&<div className="lab-choices">{a.options.map(o=><button key={o.id} lang={a.kind==="choose"?locale:explanation} className={"choice "+(answer===o.id?"selected":"")} disabled={!!feedback} aria-pressed={answer===o.id} onClick={()=>setAnswer(o.id)}>{a.kind==="choose"?target(o,locale):comprehensionCue(o,locale,explanation)}</button>)}</div>}
 {a.kind==="recall"&&<input aria-label={instruction} lang={locale} autoComplete="off" spellCheck={false} value={answer} maxLength={100} disabled={!!feedback} onChange={e=>setAnswer(e.target.value)}/>}
 {feedback?<><div role="status" className={feedback==="note"?"adaptive-feedback note":undefined}><RuneCompanion mood={feedback==="correct"?"encourage":"correct"}>{feedback==="correct"?l("Muito bem!","Well done!"):<><span>{feedback==="note"?l("Quase certo! Revise a grafia.","Nearly right! Check the spelling."):l("Compare sua resposta:","Compare your answer:")}</span><p lang={locale}>{phrase}</p></>}</RuneCompanion></div><button onClick={next}>{l("Continuar","Continue")}</button></>:<button disabled={!answer.trim()||a.kind==="listen"&&audio!=="played"&&audio!=="fallback"} onClick={check}>{l("Verificar","Check")}</button>}</>}
 </section>;
}
