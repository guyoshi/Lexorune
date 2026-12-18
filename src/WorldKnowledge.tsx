import {StandardLessonTemplate} from "./StandardLessonTemplate";
import {playFeedback} from "./lib/sfx";
import {RoundAudioButton} from "./RoundAudioButton";
import {BackIcon} from "./BackIcon";
import {useEffect,useMemo,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {loadLessonHistory,reviewVersion} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {worldKnowledge,knowledgeStatus,collectionRows,collectionSeenKey,readCollectionSeen,saveCollectionSeen} from "./lib/world-knowledge";
import type {KnowledgeItem} from "./lib/world-knowledge";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/early-island";
import {cumulativeMastery} from "./lib/review";
import {writingFeedback} from "./lib/writing-feedback";
import {stableChoices} from "./lib/adaptive-study";
import {supabase} from "./lib/supabase";
import {Tip} from "./Tip";
import {playSfxOnce} from "./lib/sfx";
export function WorldKnowledge({adventure,world,title,onExit}:{adventure:Adventure;world:string;title:string;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale;
 const [history,setHistory]=useState<ReviewHistory|null>(null),[error,setError]=useState(false),[reload,setReload]=useState(0),[query,setQuery]=useState(""),[filter,setFilter]=useState("all"),[selected,setSelected]=useState<KnowledgeItem|null>(null),[audio,setAudio]=useState<AudioState>("idle"),[playingId,setPlayingId]=useState("");
 const seenKey=collectionSeenKey(adventure.id,variant,world),[seen,setSeen]=useState(()=>readCollectionSeen(seenKey));
 useEffect(()=>setSeen(readCollectionSeen(seenKey)),[seenKey]);
 const player=useRef(createCourseAudioPlayer());
 function consult(id:string){if(seen.includes(id))return;const next=[...seen,id];setSeen(next);saveCollectionSeen(seenKey,next);}
 useEffect(()=>{if(!history)return;try{const key=seenKey+":observed",raw=localStorage.getItem(key),previous=raw?JSON.parse(raw):null;const current=history.known;if(Array.isArray(previous)&&current.some(id=>!previous.includes(id)))playSfxOnce("discovery",seenKey+":"+current.filter(id=>!previous.includes(id)).sort().join(","));localStorage.setItem(key,JSON.stringify(current));}catch{/* optional local celebration */}},[history,seenKey]);
 const close=()=>{player.current.stop();onExit();};
 useEffect(()=>{const back=(event:KeyboardEvent)=>{if(event.key!=="Escape"||event.defaultPrevented||event.isComposing)return;const el=event.target;if(el instanceof HTMLElement&&el.closest("input,textarea,select,[contenteditable=true]"))return;event.preventDefault();player.current.stop();if(selected){setSelected(null);setReload(x=>x+1);}else onExit();};window.addEventListener("keydown",back);return()=>window.removeEventListener("keydown",back);},[selected,onExit]);
 useEffect(()=>{let alive=true;setError(false);setHistory(null);if(world==="island")void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;player.current.stop();};},[adventure.id,variant,world,reload]);
 const items=useMemo(()=>worldKnowledge(world,variant,locale,history?.known??[]),[world,variant,locale,history]);
 const states=useMemo(()=>history?knowledgeStatus(items,history.known,history.events,history.seeds,new Date(),history.pendingLearning):new Map(),[items,history]);
 const mastery=useMemo(()=>history?cumulativeMastery(items,history.known,history.events,new Date(),history.seeds).worlds[0]:undefined,[items,history]);
 const labels={consolidating:l("Em consolidação","Consolidating"),unobserved:l("Não avaliada","Not assessed"),learn:l("Precisa aprender","Needs learning"),encountered:l("Encontrada","Encountered"),practised:l("Praticada","Practised"),reinforce:l("Reforçar","Needs practice"),retained:l("Retenção nas modalidades previstas","Retention in required skills")};
 const known=history?.known??[],revealed=items.filter(x=>known.includes(x.id));
 const visible=collectionRows(items,known,filter,query,new Set(items.filter(x=>states.get(x.id)==="reinforce").map(x=>x.id)));

 return <section className="world-knowledge" data-no-page-swipe><header className="knowledge-header"><button type="button" className="back-chevron" onClick={()=>{if(selected){player.current.stop();setSelected(null);setReload(x=>x+1);}else close();}} aria-label={selected?l("Voltar à mochila","Back to backpack"):l("Voltar ao mapa","Back to map")}><BackIcon/></button><div><h2 id="heading">{l("Meu conhecimento","My knowledge")}</h2><small>{title}</small></div></header>
 {world!=="island"?<p className="notice">{l("O conteúdo deste mundo ainda está em preparação.","This world's content is still being prepared.")}</p>:selected?<KnowledgePractice key={selected.id} adventure={adventure} item={selected} items={revealed} onExit={()=>{setSelected(null);setReload(x=>x+1);}}/>:!history?<><p role="status">{error?l("Não conseguimos carregar seus conhecimentos.","Could not load your knowledge."):l("Carregando…","Loading…")}</p>{error&&<button onClick={()=>setReload(x=>x+1)}>{l("Tentar novamente","Retry")}</button>}</>:<>
 <div className="knowledge-count"><strong>{revealed.length}/{items.length}</strong><progress max={Math.max(1,items.length)} value={revealed.length} aria-label={l("Descobertas","Discoveries")}/><small>{l("Descobertas · não é nota de domínio","Discoveries · not a mastery score")}</small>{mastery&&<details><summary>{mastery.retained}/{mastery.total} {l("consolidadas","consolidated")}</summary><small>{l("Exige retenção em cada modalidade prevista; os conhecimentos continuam na revisão espaçada. Não altera acesso às fases.","Requires retention in every required skill; knowledge stays in spaced review. Does not change stage access.")}</small></details>}</div>
 <input type="search" aria-label={l("Buscar conhecimento","Find knowledge")} placeholder={l("Buscar expressão…","Find a phrase…")} value={query} onChange={e=>setQuery(e.target.value)}/>
 <div className="chip-row">{[["all",l("Todas","All")],["known",l("Já encontrei","Encountered")],["unobserved",l("Não descobertas","Undiscovered")],["reinforce",l("Reforçar","Needs practice")]].map(([k,v])=><button type="button" className={"chip "+(filter===k?"on":"")} aria-pressed={filter===k} key={k} onClick={()=>setFilter(k)}>{v}</button>)}</div>
 <div className="knowledge-list">{visible.map(({slot,item:x})=>x?<article key={slot} className={"knowledge-item"+(!seen.includes(x.id)?" knowledge-new":"")}><button type="button" className="secondary knowledge-phrase" onClick={()=>{consult(x.id);player.current.stop();setSelected(x);}}><strong lang={variant}>{x.phrase}{!seen.includes(x.id)&&<span className="knowledge-new-dot" role="img" aria-label={l("Nova descoberta","New discovery")} title={l("Nova descoberta","New discovery")}/>}</strong><small>{x.meaning}</small><small>{labels[states.get(x.id) as keyof typeof labels]??labels.unobserved}</small></button><RoundAudioButton kind="play" active={audio==="playing"&&playingId===x.id} label={(audio==="playing"&&playingId===x.id?l("Parar áudio","Stop audio"):l("Ouvir","Listen"))+": "+x.phrase} onClick={()=>{if(audio==="playing"&&playingId===x.id){player.current.stop();setAudio("idle");return;}consult(x.id);setPlayingId(x.id);player.current.play(x.phrase,variant,setAudio);}}/></article>:<article key={slot} className="knowledge-locked" aria-label={l("Conhecimento não descoberto","Undiscovered knowledge")}><RuneIcon name="lock"/><strong>???</strong><small>{l("Não descoberto","Undiscovered")}</small></article>)}</div>{!visible.length&&<p>{l("Nenhuma expressão encontrada.","No matching expressions.")}</p>}
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}</>}
 {!selected&&<button type="button" className="secondary icon-action knowledge-return" onClick={close}><RuneIcon name="back"/>{l("Voltar ao mapa","Back to map")}</button>}
 </section>;
}
function KnowledgePractice({adventure,item,items,onExit}:{adventure:Adventure;item:KnowledgeItem;items:KnowledgeItem[];onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale;
 const [step,setStep]=useState<"learn"|"recognition"|"writing"|"feedback">("learn"),[answer,setAnswer]=useState(""),[result,setResult]=useState<"correct"|"incorrect"|"note">("correct"),[busy,setBusy]=useState(false),[error,setError]=useState(false),[wrong,setWrong]=useState(false),[audio,setAudio]=useState<AudioState>("idle"),[playingKind,setPlayingKind]=useState<"phrase"|"example">("phrase");
 const player=useRef(createCourseAudioPlayer()),pending=useRef<{id:string;key:string}|null>(null),lock=useRef(false);
 useEffect(()=>()=>player.current.stop(),[]);
 const choices=stableChoices([item,...items.filter(x=>x.id!==item.id&&x.phase===item.phase&&x.meaning!==item.meaning&&!x.aliases.some(a=>item.aliases.includes(a))).filter((x,i,a)=>a.findIndex(y=>y.meaning===x.meaning)===i).slice(0,2)],item.id);
 async function record(modality:"recognition"|"writing",grade:"correct"|"incorrect"|"note"){
  if(lock.current||!supabase)return;lock.current=true;setBusy(true);setError(false);player.current.stop();
  const expected=grade==="correct"?"correct":"incorrect",error_kind=grade==="note"?"spelling":null,key=modality+":"+grade,receipt=pending.current?.key===key?pending.current:{id:crypto.randomUUID(),key};pending.current=receipt;
  try{const fields="id,item_id,modality,result,error_kind";let r=await supabase.from("lesson_review_attempts").insert({id:receipt.id,adventure_id:adventure.id,target_locale:variant,route_version:reviewVersion,item_id:item.id,modality,result:expected,error_kind}).select(fields).single();if(r.error)r=await supabase.from("lesson_review_attempts").select(fields).eq("id",receipt.id).single();if(r.error||!r.data||r.data.id!==receipt.id||r.data.item_id!==item.id||r.data.modality!==modality||r.data.result!==expected||r.data.error_kind!==error_kind)throw Error();pending.current=null;setResult(grade);playFeedback(grade,receipt.id,modality==="writing"?"production":"recognition");if(modality==="recognition"){setAnswer("");setWrong(grade!=="correct");setStep(grade==="correct"?"writing":"learn");}else setStep("feedback");}catch{setError(true);}finally{lock.current=false;setBusy(false);}
 }
 function listen(text:string,kind:"phrase"|"example"="phrase"){setPlayingKind(kind);player.current.play(text,variant,setAudio);}
 return <div className="knowledge-practice practice"><button className="secondary text-button" onClick={onExit} disabled={busy}>{l("Voltar à mochila","Back to backpack")}</button><small>{item.title}</small>
 <StandardLessonTemplate kind={step==="learn"?"discover":step==="recognition"?"choose":"recall"} mode="practice" variant={variant as TargetLocale} itemId={item.id} stepKey={item.id+":"+step} phrase={item.phrase} meaning={item.meaning} notes={item.note} reading={step==="recognition"} example={step==="learn"&&item.example?{phrase:item.example,meaning:item.translation,audio:playingKind==="example"?audio:"idle",onPlay:()=>listen(item.example!,"example"),onStop:()=>{player.current.stop();setAudio("idle");}}:undefined} prompt={step==="learn"?<><p>{item.context}</p>{wrong&&<p role="status">{l("Vamos olhar o significado novamente.","Let's look at the meaning again.")}</p>}</>:step==="recognition"?<><p>{l("O que significa?","What does this mean?")}</p>{item.example&&<p lang={variant}>{item.example}</p>}</>:<><p>{l("Agora escreva de memória.","Now write from memory.")}</p><p>{item.meaning}</p>{item.cloze&&<p lang={variant}>{item.cloze}</p>}</>} answer={answer} audio={playingKind==="phrase"?audio:"idle"} busy={busy} diagnostic={step==="writing"} options={choices.map(x=>({id:x.id,content:x.meaning}))} onPlay={()=>listen(item.phrase)} onStop={()=>{player.current.stop();setAudio("idle");}} onText={()=>{player.current.stop();setAudio("fallback");}} onAnswer={setAnswer} onSubmit={value=>{if(step==="learn"){player.current.stop();setAudio("idle");setAnswer("");setStep("recognition");}else if(step==="recognition")void record("recognition",value===item.id?"correct":"incorrect");else if(step==="writing")void record("writing",value==="__unknown__"?"incorrect":writingFeedback(value,item.aliases,variant));}} onContinue={onExit} feedback={step==="feedback"?{kind:result,detail:<><p>{item.meaning}</p><p>{l("Prática registrada. A revisão vai considerar esta expressão; nenhuma fase foi aprovada por esta atividade.","Practice recorded. Review will consider this phrase; no stage was approved by this activity.")}</p></>}:undefined}/>

 {error&&<p role="alert">{l("Não conseguimos registrar a resposta. Tente novamente.","Could not save your response. Try again.")}</p>}{audio==="fallback"&&<p>{l("Áudio indisponível.","Audio unavailable.")}</p>}</div>;
}
