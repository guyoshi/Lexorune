import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {guardianReference} from "./lib/worlds/island/reference-checkpoints";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {TargetLocale} from "./lib/study/core";
import type {AudioState} from "./lib/speech";
import {support} from "./lib/study/core";
import {GuardianIntentSpeech} from "./GuardianIntentSpeech";
import type {BetaObservation} from "./GuardianIntentSpeech";
import {PageHeader} from "./PageHeader";
import {Tip} from "./Tip";
import {RuneCompanion} from "./RuneCompanion";
import type {BetaAsrModel} from "../supabase/functions/_shared/guardian-beta-hybrid";
import "./guardian-audio-beta.css";
import {RuneIcon} from "./RuneIcon";
const scenarios=[{f:0,o:7,pt:"Pedir água",en:"Ask for water"},{f:0,o:0,pt:"Cumprimentar de manhã",en:"Morning greeting"},{f:0,o:2,pt:"Apresentar-se como Ana",en:"Introduce yourself as Ana"},{f:0,o:3,pt:"Pedir repetição",en:"Ask for repetition"},{f:0,o:9,pt:"Estar perdido",en:"Being lost"},{f:1,o:0,pt:"Cumprimentar à tarde",en:"Afternoon greeting"},{f:1,o:2,pt:"Confirmar o nome",en:"Confirm your name"},{f:1,o:3,pt:"Pedir esclarecimento",en:"Ask for clarification"},{f:1,o:7,pt:"Pedir um mapa",en:"Ask for a map"},{f:1,o:9,pt:"Pedir um médico",en:"Ask for a doctor"},{f:2,o:2,pt:"Representar pessoa do Brasil",en:"Role-play someone from Brazil"},{f:2,o:7,pt:"Pedir dois cafés",en:"Order two coffees"},{f:2,o:9,pt:"Pedir ambulância (ficção)",en:"Ask for an ambulance (fiction)"},{f:3,o:7,pt:"Pagar com cartão",en:"Pay by card"},{f:3,o:9,pt:"Pedir polícia (ficção)",en:"Ask for police (fiction)"}] as const;
type Entry=BetaObservation&{scenario:string;variant:TargetLocale;expected:string;spoken:string};
export function GuardianAudioBeta({initialVariant,onExit,owner=false}:{initialVariant:string;onExit:()=>void;owner?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>(["en-GB","en-US","es-ES","es-MX"].includes(initialVariant)?initialVariant as TargetLocale:"en-GB"),[index,setIndex]=useState(0),[audio,setAudio]=useState<AudioState>("idle"),[rows,setRows]=useState<Entry[]>([]),[copied,setCopied]=useState(false),[copyFailed,setCopyFailed]=useState(false),[model,setModel]=useState<BetaAsrModel>("whisper-large-v3"),[notice,setNotice]=useState<{text:string;mood:"correct"|"encourage"}|null>(null),noticeTimer=useRef<ReturnType<typeof setTimeout>|null>(null),player=useRef(createCourseAudioPlayer());
 const s=scenarios[index],task=guardianReference(s.f,variant)[s.o],key=variant+":"+index+":"+model;
 useEffect(()=>()=>{player.current.stop();if(noticeTimer.current!==null)clearTimeout(noticeTimer.current);},[]);
 function dismissNotice(){if(noticeTimer.current!==null)clearTimeout(noticeTimer.current);noticeTimer.current=null;setNotice(null);}
 function flash(o:BetaObservation){dismissNotice();const text=o.reason==="provider_rate_limit"?l("A cota da Groq foi atingida.","Groq quota reached."):o.reason==="no_speech"?l("Não ouvi você. Vamos de novo?","I didn’t hear you. Let’s try again?"):o.reason==="other_language"?l("Tente responder no idioma escolhido!","Try answering in the target language!"):o.result==="correct"?l("Muito bem!","Well done!"):o.result==="incorrect"?l("Tente outra resposta.","Try a different answer."):o.result==="unavailable"?l("Não consegui avaliar agora.","I couldn’t check that just now."):l("Pode repetir?","Could you say that again?");setNotice({text,mood:o.result==="correct"?"correct":"encourage"});noticeTimer.current=setTimeout(()=>{setNotice(null);noticeTimer.current=null;},5500);}
 function select(i:number){player.current.stop();setAudio("idle");setIndex(i);}
 function observe(o:BetaObservation){flash(o);setCopied(false);setRows(x=>{const next=[...x,{...o,variant,scenario:l(s.pt,s.en),expected:"",spoken:""}];return owner?next:next.slice(-30);});}
 function label(r:Entry["result"]){return r==="correct"?l("Adequada","Appropriate"):r==="incorrect"?l("Inadequada","Inappropriate"):r==="uncertain"?l("Inconclusiva","Inconclusive"):l("Indisponível","Unavailable");}
 function reason(r:Entry){return r.reason==="provider_rate_limit"?l("Cota Groq atingida. ","Groq quota reached. ")+(r.retryAfter?l("Tente novamente em ","Retry in ")+Math.ceil(r.retryAfter)+" s":""):r.source==="semantic_rate_limit"?l("Cota da análise semântica atingida.","Semantic quota reached."):r.reason==="no_speech"?l("Nenhuma fala detectada.","No speech detected."):r.reason==="other_language"?l("Outro idioma.","Different language."):r.reason==="daily_limit"?l("Limite diário de 30 testes.","Daily limit of 30 tests."):r.reason==="global_limit"?l("Cota coletiva da beta atingida.","Shared beta quota reached."):r.reason==="audio_uncertain"?l("Qualidade de áudio incerta.","Uncertain audio quality."):r.reason==="meaning_uncertain"?l("Sentido não confirmado.","Meaning not confirmed."):r.reason==="busy"?l("Aguarde a tentativa anterior terminar.","Let the previous attempt finish."):r.result==="unavailable"?l("Falha de gravação ou serviço. Sem nota.","Recording or service unavailable. No score."):"";}
 async function copy(){setCopyFailed(false);try{await navigator.clipboard.writeText(rows.map((r,i)=>[i+1,r.variant,r.scenario,r.expected||"?",r.spoken||"(frase dita não informada)",r.transcript??"(sem transcrição)",r.result,r.reason,r.elapsedMs??"",r.model??"",r.source??"",r.semanticInput??"",r.semanticOutput??""].join(" | ")).join("\n"));setCopied(true);}catch{setCopied(false);setCopyFailed(true);}}
 function resultCard(r:Entry,i:number){return <div key={i} className="guardian-beta-result">
 <div className="beta-result-heading"><strong>{i+1}. {r.scenario}</strong><small>{r.variant}</small></div>
 <div role={i===rows.length-1?"status":undefined} className="beta-result-status" data-result={r.result}><strong>{label(r.result)}</strong>{r.elapsedMs!==null&&<small>{(r.elapsedMs/1000).toFixed(1)} s</small>}</div>
 <p className="beta-transcript"><small>{l("O sistema ouviu (pode errar)","System heard (may be wrong)")}</small><span lang={r.variant}>{r.transcript||l("Sem transcrição","No transcript")}</span></p>
 {reason(r)&&<p className="beta-reason">{reason(r)}</p>}
 {r.model&&<small className="beta-tech">{r.model} · {r.source??"?"}</small>}
 <label>{l("O que eu disse (opcional)","What I said (optional)")}<input maxLength={240} placeholder={l("Escreva sua frase","Type your phrase")} value={r.spoken} autoComplete="off" onChange={e=>{setCopied(false);setRows(prev=>prev.map((x,j)=>j===i?{...x,spoken:e.target.value}:x));}}/></label>
 <label>{l("Resultado esperado","Expected result")}<select value={r.expected} onChange={e=>{setCopied(false);setRows(prev=>prev.map((x,j)=>j===i?{...x,expected:e.target.value}:x));}}><option value="">{l("Escolher","Choose")}</option><option value="correct">{l("Adequada","Appropriate")}</option><option value="incorrect">{l("Inadequada","Inappropriate")}</option><option value="uncertain">{l("Inconclusiva","Inconclusive")}</option></select></label>
 </div>;}
 return <section className="practice guardian-audio-beta">
 <PageHeader title={l("Avaliação oral","Oral assessment")} onBack={onExit} actions={<><span className="eyebrow">Beta</span><Tip kind="info">{owner?l("Desenvolvimento: cotas reais da Groq. Veja o consumo no Studio. Sem alterar progresso. Copie os resultados antes de sair.","Development: actual Groq quotas. Check usage in Studio. No progress changes. Copy results before leaving."):l("Teste voluntário, sem alterar progresso ou desbloquear o Guardião. Até 30 verificações por dia UTC, sujeitas à cota coletiva. Copie os resultados antes de sair: ficam apenas nesta sessão.","Voluntary test; no progress or Guardian unlock. Up to 30 checks per UTC day, subject to the shared quota. Copy results before leaving: they are kept only for this session.")}</Tip></>}/>
 <label>{l("Idioma","Language")}<select value={variant} onChange={e=>{player.current.stop();setAudio("idle");setVariant(e.target.value as TargetLocale);}}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>{l("Situação","Situation")}<select value={index} onChange={e=>select(Number(e.target.value))}>{scenarios.map((v,i)=><option value={i} key={i}>{l(v.pt,v.en)}</option>)}</select></label>
 <div className="beta-cue"><p>{support(task.interaction!.cue,locale)}</p><button className="secondary beta-listen" type="button" disabled={audio==="playing"} onClick={()=>player.current.play(variant.startsWith("es")?task.interaction!.audio.es:task.interaction!.audio.en,variant,setAudio)}><RuneIcon name="sound"/>{l("Ouvir","Listen")}</button></div>
 {audio==="fallback"&&<p role="status" className="beta-reason">{l("Áudio indisponível. Teste apenas o reconhecimento.","Audio unavailable. Test recognition only.")}</p>}
 <details className="beta-model"><summary>{l("Opções de teste","Test options")}</summary><label>{l("Reconhecimento","Speech recognition")}<select value={model} onChange={e=>{dismissNotice();setModel(e.target.value as BetaAsrModel);}}><option value="whisper-large-v3">Whisper V3</option><option value="whisper-large-v3-turbo">Whisper V3 Turbo</option></select></label></details>
 <GuardianIntentSpeech key={key} beta betaModel={model} variant={variant} form={s.f} ordinal={s.o} onBefore={()=>{dismissNotice();player.current.stop();setAudio("idle");}} onResult={()=>{}} onObservation={observe}/>
 {notice&&<div className="beta-lexo-feedback" role="status"><RuneCompanion say={notice.text} mood={notice.mood}/></div>}
 {rows.length>0&&<div className="beta-results"><h3>{l("Resultado","Result")}</h3>{resultCard(rows[rows.length-1],rows.length-1)}
 {rows.length>1&&<details className="beta-history"><summary>{l("Testes anteriores","Previous tests")} ({rows.length-1})</summary>{rows.slice(0,-1).map(resultCard)}</details>}
 <button type="button" className="secondary" onClick={()=>void copy()}>{copied?l("Copiado","Copied"):l("Copiar relatório","Copy report")} ({rows.length})</button>
 <small>{l("Copie antes de sair.","Copy before leaving.")}</small>{copyFailed&&<p role="status">{l("Não foi possível copiar. Tente novamente.","Could not copy. Try again.")}</p>}
 <button type="button" className="text-button" onClick={()=>{setRows([]);setCopied(false);setCopyFailed(false);}}>{l("Limpar testes","Clear tests")}</button></div>}
 </section>;
}
