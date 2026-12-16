import {ExerciseChoices} from "./ExerciseControls";
import {RoundAudioButton} from "./RoundAudioButton";
import {BackIcon} from "./BackIcon";
import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useRef,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import type {LexicalSet} from "./lib/island-lexical";
import {lexicalEntries} from "./lib/island-lexical";
import {useUi} from "./lib/i18n";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import {useLearnerName} from "./LearnerVoice";
import {addressLearner} from "./lib/learner-voice";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {stableChoices} from "./lib/adaptive-study";
import {writingFeedback} from "./lib/writing-feedback";
import {supabase} from "./lib/supabase";
import {useActiveStudy} from "./lib/use-daily-journey";
import {syncDaily} from "./lib/journey-sync";
import {playFeedback} from "./lib/sfx";

// No phase approval is issued here. Every unit is presented before recognition and independent writing.
export function LexicalPractice({adventure,set,onExit}:{adventure:Adventure;set:LexicalSet;onExit:()=>void}){
 const {locale}=useUi(),learner=useLearnerName(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt,variant=adventure.target_locale;
 const entries=lexicalEntries(set,variant),[index,setIndex]=useState(0),[mode,setMode]=useState<"learn"|"recognise"|"write"|"feedback"|"done">("learn"),[answer,setAnswer]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(false),[wrong,setWrong]=useState(false),[feedback,setFeedback]=useState<"correct"|"note"|"incorrect">("correct"),[audio,setAudio]=useState<AudioState>("idle"),[playingKind,setPlayingKind]=useState<"word"|"example">("word");
 const player=useRef(createCourseAudioPlayer()),lock=useRef(false),pending=useRef<{id:string;key:string}|null>(null),entry=entries[index];
 useActiveStudy(adventure,mode!=="done"&&!busy);
 useEffect(()=>()=>{player.current.stop();void syncDaily(adventure).catch(()=>{});},[adventure.id,variant]);
 function stop(){player.current.stop();setAudio("idle");}
 function play(value:string,kind:"word"|"example"){if(audio==="playing"&&playingKind===kind){stop();return;}setPlayingKind(kind);player.current.play(value,variant,setAudio);}
 function next(){stop();setAnswer("");setWrong(false);setError(false);pending.current=null;if(index+1>=entries.length){setMode("done");void syncDaily(adventure).catch(()=>{});}else{setIndex(i=>i+1);setMode("learn");}}
 async function record(modality:"recognition"|"writing",grade:"correct"|"note"|"incorrect"){
  if(lock.current||!entry||!supabase)return;lock.current=true;setBusy(true);setError(false);stop();
  const result=grade==="correct"?"correct":"incorrect",error_kind=grade==="note"?"spelling":null,key=entry.id+":"+modality+":"+grade,receipt=pending.current?.key===key?pending.current:{id:crypto.randomUUID(),key};pending.current=receipt;
  try{const fields="id,item_id,modality,result,error_kind",payload={id:receipt.id,adventure_id:adventure.id,target_locale:variant,route_version:"0.1.0",item_id:entry.id,modality,result,error_kind};
   let r=await supabase.from("lesson_review_attempts").insert(payload).select(fields).single();if(r.error)r=await supabase.from("lesson_review_attempts").select(fields).eq("id",receipt.id).single();
   if(r.error||!r.data||r.data.id!==receipt.id||r.data.item_id!==entry.id||r.data.modality!==modality||r.data.result!==result||r.data.error_kind!==error_kind)throw Error("receipt");
   pending.current=null;playFeedback(grade,receipt.id,modality==="writing"?"production":"recognition");
   if(modality==="recognition"){if(grade==="correct"){setWrong(false);setMode("write");}else{setWrong(true);setMode("learn");}}else{setFeedback(grade);setMode("feedback");}
  }catch{setError(true);}finally{lock.current=false;setBusy(false);}
 }
 useBackLayer(1,()=>{if(busy||lock.current)return false;onExit();return true;},55);
 if(!entry)return <button onClick={onExit}>{l("Voltar","Back")}</button>;
 const pool=entries.filter(x=>x.id!==entry.id&&x.meaning[n]!==entry.meaning[n]&&!x.aliases.some(a=>entry.aliases.includes(a)));const choices=stableChoices([entry,...pool.slice(0,2)],entry.id);
 return <section className="practice lexical-practice"><button className="corner-exit back-chevron" aria-label={l("Voltar à fase","Back to stage")} onClick={onExit}><BackIcon/></button><span className="eyebrow">{l("Vocabulário extra","Extra vocabulary")}</span><h2 id="heading">{set.title[n]}</h2>
 {mode==="done"?<><RuneCompanion mood="encourage" say={addressLearner(l("Prática concluída!","Practice complete!"),learner)}/><p>{l("Os itens reconhecidos foram guardados para revisão. Você pode voltar quando quiser.","Recognised items have been saved for review. You can return whenever you like.")}</p><button onClick={onExit}>{l("Voltar à fase","Back to stage")}</button></>:<>
 <div className="progress-label"><span>{index+1}/{entries.length}</span><progress max={entries.length} value={index}/></div>
 {mode==="learn"?<><RuneCompanion say={addressLearner(l("Conheça esta palavra e veja como é usada.","Discover this word and see how it is used."),learner,index===0)}/>{wrong&&<p role="status">{l("Vamos olhar o significado novamente.","Let's look at the meaning again.")}</p>}<strong className="extra-phrase" lang={variant}>{entry.phrase}</strong><p>{entry.meaning[n]}</p><RoundAudioButton kind="play" active={audio==="playing"&&playingKind==="word"} label={audio==="playing"&&playingKind==="word"?l("Parar áudio","Stop audio"):l("Ouvir palavra","Listen to word")} onClick={()=>play(entry.phrase,"word")}/><div className="notice"><small>{l("Exemplo de uso","Example in use")}</small><p lang={variant}>{entry.example}</p>{n===0&&entry.translationPt&&<p>{entry.translationPt}</p>}<RoundAudioButton kind="play" active={audio==="playing"&&playingKind==="example"} label={audio==="playing"&&playingKind==="example"?l("Parar áudio","Stop audio"):l("Ouvir exemplo","Listen to example")} onClick={()=>play(entry.example,"example")}/>{entry.note[n]&&<p>{entry.note[n]}</p>}</div>{audio==="fallback"&&<p role="status">{l("Áudio indisponível neste aparelho.","Audio unavailable on this device.")}</p>}<button onClick={()=>{stop();setMode("recognise");}}>{l("Praticar","Practise")}</button></>:mode==="recognise"?<><RuneCompanion say={l("Qual é o significado?","What does this mean?")}/><strong className="extra-phrase" lang={variant}>{entry.phrase}</strong>{entry.cloze&&<p lang={variant}>{entry.example}</p>}<ExerciseChoices disabled={busy} selected="" options={choices.map(x=>({id:x.id,content:x.meaning[n]}))} onSelect={id=>void record("recognition",id===entry.id?"correct":"incorrect")}/></>:mode==="write"?<><RuneCompanion say={l("Agora escreva de memória, sem olhar o modelo.","Now write from memory without looking at the model.")}/><strong>{entry.meaning[n]}</strong>{entry.cloze&&<p lang={variant}>{entry.cloze}</p>}<input lang={variant} aria-label={l("Sua resposta","Your answer")} value={answer} autoComplete="off" spellCheck={false} maxLength={120} disabled={busy} onChange={e=>setAnswer(e.target.value)}/><button disabled={busy||!answer.trim()} onClick={()=>void record("writing",writingFeedback(answer,entry.aliases,variant))}>{l("Verificar","Check")}</button><button className="secondary" disabled={busy} onClick={()=>void record("writing","incorrect")}>{l("Ainda não sei","I don't know yet")}</button></>:<><div className={"adaptive-feedback "+feedback} role="status"><strong>{feedback==="correct"?l("Correto!","Correct!"):feedback==="note"?l("Atenção à grafia","Check the spelling"):l("Vamos reforçar","Let's practise")}</strong><p lang={variant}>{entry.phrase}</p><p>{entry.meaning[n]}</p></div><button onClick={next}>{l("Continuar","Continue")}</button></>}
 {error&&<p role="alert">{l("Não conseguimos guardar a resposta. Tente novamente.","Could not save your answer. Try again.")}</p>}
 </>}</section>;
}
