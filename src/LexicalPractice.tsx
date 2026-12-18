import {StandardLessonTemplate} from "./StandardLessonTemplate";
import type {TargetLocale} from "./lib/study/core";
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
   if(modality==="recognition"){if(grade==="correct"){setAnswer("");setWrong(false);setMode("write");}else{setAnswer("");setWrong(true);setMode("learn");}}else{setFeedback(grade);setMode("feedback");}
  }catch{setError(true);}finally{lock.current=false;setBusy(false);}
 }
 useBackLayer(1,()=>{if(busy||lock.current)return false;onExit();return true;},55);
 if(!entry)return <button onClick={onExit}>{l("Voltar","Back")}</button>;
 const pool=entries.filter(x=>x.id!==entry.id&&x.meaning[n]!==entry.meaning[n]&&!x.aliases.some(a=>entry.aliases.includes(a)));const choices=stableChoices([entry,...pool.slice(0,2)],entry.id);
 return <section className="practice lexical-practice"><button className="corner-exit back-chevron" aria-label={l("Voltar à fase","Back to stage")} onClick={onExit}><BackIcon/></button><span className="eyebrow">{l("Vocabulário extra","Extra vocabulary")}</span><h2 id="heading">{set.title[n]}</h2>
 {mode==="done"?<><RuneCompanion mood="encourage" say={addressLearner(l("Prática concluída!","Practice complete!"),learner)}/><p>{l("Os itens reconhecidos foram guardados para revisão. Você pode voltar quando quiser.","Recognised items have been saved for review. You can return whenever you like.")}</p><button onClick={onExit}>{l("Voltar à fase","Back to stage")}</button></>:<>
 <div className="progress-label"><span>{index+1}/{entries.length}</span><progress max={entries.length} value={index}/></div>
 {mode==="learn"?<><StandardLessonTemplate kind="discover" mode="practice" variant={variant as TargetLocale} itemId={entry.id} stepKey={entry.id+":learn"} phrase={entry.phrase} meaning={entry.meaning[n]} notes={entry.note[n]} example={{phrase:entry.example,meaning:n===0?entry.translationPt:undefined,audio:playingKind==="example"?audio:"idle",onPlay:()=>play(entry.example,"example"),onStop:stop}} prompt={<><p>{addressLearner(l("Conheça esta palavra e veja como é usada.","Discover this word and see how it is used."),learner,index===0)}</p>{wrong&&<p role="status">{l("Vamos olhar o significado novamente.","Let's look at the meaning again.")}</p>}</>} answer="" audio={playingKind==="word"?audio:"idle"} busy={busy} onPlay={()=>play(entry.phrase,"word")} onStop={stop} onText={stop} onAnswer={()=>{}} onSubmit={()=>{stop();setAnswer("");setMode("recognise");}} onContinue={()=>{}}/></>:<StandardLessonTemplate kind={mode==="recognise"?"choose":"recall"} mode="practice" variant={variant as TargetLocale} itemId={entry.id} stepKey={entry.id+":"+mode} phrase={entry.phrase} reading={mode==="recognise"} prompt={mode==="recognise"?<><p>{l("Qual é o significado?","What does this mean?")}</p>{entry.cloze&&<p lang={variant}>{entry.example}</p>}</>:<><p>{l("Agora escreva de memória, sem olhar o modelo.","Now write from memory without looking at the model.")}</p><strong>{entry.meaning[n]}</strong>{entry.cloze&&<p lang={variant}>{entry.cloze}</p>}</>} options={choices.map(x=>({id:x.id,content:x.meaning[n]}))} answer={answer} audio="idle" busy={busy} diagnostic={mode==="write"} onPlay={()=>{}} onStop={()=>{}} onText={()=>{}} onAnswer={setAnswer} onSubmit={value=>{if(mode==="recognise")void record("recognition",value===entry.id?"correct":"incorrect");else if(mode==="write")void record("writing",value==="__unknown__"?"incorrect":writingFeedback(value,entry.aliases,variant));}} onContinue={next} feedback={mode==="feedback"?{kind:feedback,detail:<p>{entry.meaning[n]}</p>}:undefined}/>}

 {error&&<p role="alert">{l("Não conseguimos guardar a resposta. Tente novamente.","Could not save your answer. Try again.")}</p>}
 </>}</section>;
}
