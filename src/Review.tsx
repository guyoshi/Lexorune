import {useEffect,useRef,useState} from "react";
import {supabase} from "./lib/supabase";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {phrase,meaning,gradeRecall,validSnapshot,lessonText,supportLanguage} from "./lib/practice";
import {findVoice,stopSpeech} from "./lib/speech";
import {items,key,discovered,queue,returning,schedule,indicators,alternativesReady} from "./lib/review";
import type {Item,ReviewKey,ReviewRow,ReviewMode} from "./lib/review";
export function Review({adventure,onExit}:{adventure:Adventure;onExit:()=>void}){
 const {t,locale}=useUi();
 const [rows,setRows]=useState<ReviewRow[]>([]),[cursor,setCursor]=useState(0),[loading,setLoading]=useState(true),[error,setError]=useState(""),[retry,setRetry]=useState(0),[view,setView]=useState<"library"|"review"|"done">("library");
 const [session,setSession]=useState<ReviewKey[]>([]),[index,setIndex]=useState(0),[mode,setMode]=useState<ReviewMode>("daily"),[answer,setAnswer]=useState(""),[result,setResult]=useState<"correct"|"incorrect"|null>(null),[busy,setBusy]=useState(false),[heard,setHeard]=useState(false),[noAudio,setNoAudio]=useState(false),[playing,setPlaying]=useState(false),[voiceLabel,setVoiceLabel]=useState(""),[deadline,setDeadline]=useState(0),[remaining,setRemaining]=useState(0),[count,setCount]=useState(0),[query,setQuery]=useState(""),[optionSeed,setOptionSeed]=useState(0);
 const lock=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stopSpeech();};},[]);
 useEffect(()=>{let active=true;setLoading(true);setError("");async function load(){try{if(!supabase)throw Error();
 const [r,p]=await Promise.all([supabase.from("review_cards").select("item_id,modality,revision,card,last_result,consecutive_delayed,due_at,reviewed_at").eq("adventure_id",adventure.id),supabase.from("practice_checkpoints").select("snapshot").eq("adventure_id",adventure.id).eq("phase_id","island.greet").maybeSingle()]);
 if(r.error||p.error)throw Error();if(!active)return;
 if(p.data&&!validSnapshot(p.data.snapshot))throw Error();
 setRows((r.data??[]) as ReviewRow[]);setCursor(p.data?.snapshot?.cursor??0);setView("library");
 }catch{if(active)setError(t("Não conseguimos carregar a revisão."));}finally{if(active)setLoading(false);}}void load();return()=>{active=false;};},[adventure.id,retry]);
 useEffect(()=>{if(view!=="review"||mode!=="emergency")return;const update=()=>setRemaining(Math.max(0,Math.ceil((deadline-Date.now())/1000)));update();const timer=window.setInterval(update,1000);return()=>window.clearInterval(timer);},[view,mode,deadline]);
 const current=session[index],chunk=current?items.indexOf(current.item_id):-1;
 const expired=mode==="emergency"&&deadline>0&&Date.now()>=deadline;
 function resetStep(){stopSpeech();setAnswer("");setResult(null);setHeard(false);setNoAudio(false);setPlaying(false);setVoiceLabel("");setError("");}
 function begin(m:ReviewMode,item?:Item){const q=queue(cursor,rows,new Date(),m,adventure.daily_minutes,item);setSession(q);setOptionSeed(Math.floor(Math.random()*6));setIndex(0);setCount(0);setMode(m);setDeadline(m==="emergency"?Date.now()+300000:0);setRemaining(m==="emergency"?300:0);resetStep();setView(q.length?"review":"done");}
 function next(){resetStep();if(index+1>=session.length||expired)setView("done");else setIndex(i=>i+1);}
 function speak(i:number,assess:boolean){if(playing)return;
 if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){setNoAudio(true);return;}
 const v=findVoice(window.speechSynthesis.getVoices(),adventure.target_locale);if(!v){setNoAudio(true);return;}
 stopSpeech();const u=new SpeechSynthesisUtterance(phrase(i,adventure.target_locale));u.voice=v.voice;u.lang=v.voice.lang;u.rate=.85;setVoiceLabel(v.exact?"":v.voice.lang);setPlaying(true);
 u.onend=()=>{if(alive.current){setPlaying(false);if(assess)setHeard(true);}};u.onerror=()=>{if(alive.current){setPlaying(false);setNoAudio(true);}};window.speechSynthesis.speak(u);
 }
 async function save(){
 if(!supabase||!current||!result||lock.current)return;lock.current=true;setBusy(true);setError("");
 try{
 const previous=rows.find(r=>key(r)===key(current));const state=schedule(previous,result,new Date());
 const r=previous?await supabase.from("review_cards").update(state).eq("adventure_id",adventure.id).eq("item_id",current.item_id).eq("modality",current.modality).eq("revision",previous.revision).select("revision").maybeSingle():await supabase.from("review_cards").insert({adventure_id:adventure.id,...current,...state}).select("revision").single();
 if(r.error||!r.data)throw Error();
 if(alive.current){setRows(old=>[...old.filter(r=>key(r)!==key(current)),{...current,...state}]);setCount(c=>c+1);next();}
 }catch{if(alive.current)setError(t("Não conseguimos salvar. Recarregue o progresso."));}finally{lock.current=false;if(alive.current)setBusy(false);}
 }
 if(loading)return <h2 id="heading" role="status">{t("Carregando revisão…")}</h2>;
 if(error&&view==="library")return <><h2 id="heading">{t("Minha mochila")}</h2><p role="alert">{error}</p><button onClick={()=>setRetry(x=>x+1)}>{t("Tentar novamente")}</button><button className="secondary" onClick={onExit}>{t("Voltar")}</button></>;
 if(view==="done"||expired&&!busy&&!result)return <><h2 id="heading">{t("Revisão encerrada")}</h2><p>{t("Atividades registradas")}: {count}</p><p>{t("Sem punição. Você pode continuar quando quiser.")}</p><button onClick={()=>{resetStep();setView("library");}}>{t("Minha mochila")}</button><button className="secondary" onClick={onExit}>{t("Voltar à aventura")}</button></>;
 if(view==="review"&&current){
 const text=lessonText[supportLanguage(locale)],isWriting=current.modality==="writing",isListening=current.modality==="listening";
 const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 const options=permutations[(optionSeed+index)%6];
 return <><h2 id="heading">{isWriting?t("Recupere a expressão"):isListening?t("Escute e escolha o significado"):t("Leia e escolha o significado")}</h2><p className="hint">{index+1}/{session.length}{mode==="emergency"&&" · "+Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")}</p>
 {isWriting?<><p>{[text.meet,text.morning,text.leave][chunk]}</p><input aria-label={t("Sua resposta")} value={answer} maxLength={100} autoComplete="off" disabled={!!result||busy} onChange={e=>setAnswer(e.target.value)}/></>:<>{isListening?<><button className="secondary" disabled={playing||busy} onClick={()=>speak(chunk,true)}>{playing?t("Reproduzindo…"):t("Ouvir")}</button>{voiceLabel&&<p>{t("Voz alternativa")}: {voiceLabel}</p>}{noAudio&&<p role="status">{t("Sem áudio disponível. Pule sem perder progresso.")}</p>}</>:<p className="phrase" lang={adventure.target_locale}>{phrase(chunk,adventure.target_locale)}</p>}{(!isListening||heard)&&<div className="choices">{options.map(i=><button key={i} className={"choice "+(answer===String(i)?"selected":"")} aria-pressed={answer===String(i)} disabled={!!result||busy} onClick={()=>setAnswer(String(i))}>{meaning(i,locale,adventure.target_locale)}</button>)}</div>}</>}
 {result?<><p role="status" className="notice">{result==="correct"?t("Muito bem!"):t("Veja a expressão:")} <strong lang={adventure.target_locale}>{phrase(chunk,adventure.target_locale)}</strong></p><button disabled={busy} onClick={save}>{busy?t("Salvando…"):t("Continuar")}</button></>:<button disabled={busy||!answer.trim()||(isListening&&!heard)||expired} onClick={()=>setResult(isWriting?gradeRecall(chunk,adventure.target_locale,answer):Number(answer)===chunk?"correct":"incorrect")}>{t("Verificar")}</button>}
 {error&&<><p role="alert">{error}</p><button disabled={busy} className="secondary" onClick={()=>setRetry(x=>x+1)}>{t("Recarregar progresso")}</button></>}
 {!result&&<button className="text-button" disabled={busy} onClick={next}>{t("Pular sem avaliar")}</button>}<button className="text-button" disabled={busy} onClick={()=>{resetStep();setView("library");}}>{t("Encerrar revisão")}</button></>;
 }
 const learned=discovered(cursor),due=queue(cursor,rows,new Date(),"daily",adventure.daily_minutes);
 return <><div className="bag-banner"><span aria-hidden="true" className="bag-symbol">▣</span><div><span className="eyebrow">{t("Sua jornada")}</span><h2 id="heading">{t("Minha mochila")}</h2><p className="hint">{t("Conhecimentos e habilidades desta aventura")}</p></div></div>
 {!learned.length?<><p>{t("Descubra suas primeiras expressões na aventura.")}</p><button onClick={onExit}>{t("Voltar à aventura")}</button></>:<>
 {returning(rows,new Date())&&<><p>{t("Bem-vindo de volta! Sem pendências obrigatórias.")}</p><button onClick={()=>begin("return")}>{t("Missão de retorno")}</button></>}
 <button disabled={!due.length} onClick={()=>begin("daily")}>{t("Revisar agora")} · {due.length}</button>
 {!due.length&&<p>{t("Nenhuma revisão agendada agora.")}</p>}
 <button className="secondary" onClick={()=>begin("emergency")}>{t("Missão de 5 minutos")}</button>
 <h3>{t("Biblioteca de expressões")}</h3><input aria-label={t("Buscar expressão")} placeholder={t("Buscar expressão")} value={query} onChange={e=>setQuery(e.target.value)}/>
 {learned.filter(item=>{const i=items.indexOf(item);return (phrase(i,adventure.target_locale)+" "+meaning(i,locale,adventure.target_locale)).toLowerCase().includes(query.toLowerCase());}).map(item=>{const i=items.indexOf(item);return <div className="review-item" key={item}><strong lang={adventure.target_locale}>{phrase(i,adventure.target_locale)}</strong><p>{meaning(i,locale,adventure.target_locale)}</p><button className="secondary" disabled={playing} onClick={()=>speak(i,false)}>{t("Ouvir")}</button>{alternativesReady(rows,item)&&item!=="morning"&&<p className="hint">{t("Alternativa para explorar")}: {adventure.target_language==="es"?(item==="hello"?"Buenas (informal)":"Hasta luego"):(item==="hello"?"Hi":"Bye")}</p>}<button className="text-button" onClick={()=>begin("manual",item)}>{t("Revisar expressão")}</button></div>;})}
 {voiceLabel&&<p>{t("Voz alternativa")}: {voiceLabel}</p>}{noAudio&&<p>{t("Sem áudio disponível. Pule sem perder progresso.")}</p>}
 <h3>{t("Minhas habilidades")}</h3><p className="hint">{t("Cumprimentar e despedir-se")} · {t("Indicadores de prática, não certificação.")}</p>
 {learned.map(item=><div className="review-item" key={item}><strong lang={adventure.target_locale}>{phrase(items.indexOf(item),adventure.target_locale)}</strong>{indicators(rows,item).map(x=><p className="hint" key={x.modality}>{t(x.modality==="writing"?"Escrita":x.modality==="reading"?"Leitura":"Escuta")}: {t(x.status==="unverified"?"Não avaliada":x.status==="reinforce"?"Reforçar":x.status==="retained"?"Retenção observada":"Praticada")}</p>)}<p className="hint">{t("Fala")}: {t("Não avaliada")}</p></div>)}
 <button className="secondary" onClick={()=>begin("manual")}>{t("Revisar habilidade")}</button><button className="text-button" onClick={onExit}>{t("Voltar à aventura")}</button></>}
 </>;
}
