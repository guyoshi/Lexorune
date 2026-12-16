import {laterDiscoveryItems} from "./lib/later-discovery-items";
import {saveDiscoveryRecognition} from "./lib/discovery-receipt";
import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import type {TargetLocale} from "./lib/study/core";
import {villageExpressions,villagePostcard} from "./lib/village-discoveries";
import {forestExpressions,forestPostcard,forestDiscoveryTitle} from "./lib/forest-discoveries";
import {RoundAudioButton} from "./RoundAudioButton";
import {LessonPrompt,LessonExpression} from "./LessonPrompt";
import {LessonFeedback} from "./LessonFeedback";
import {ExerciseChoices,ExerciseAnswer} from "./ExerciseControls";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {normaliseStudyAnswer} from "./lib/study/core";
import {Tip} from "./Tip";
import {PronunciationPractice} from "./PronunciationPractice";
import {useSilent} from "./SilentMode";
import {deferSpeech,isSilent} from "./lib/silent-mode";

const PostcardScreen=lazy(()=>import("./PostcardScreen").then(m=>({default:m.PostcardScreen})));
// Shared Village discovery for the Studio and an eligible learner map.
// Studio previews never write receipts. Learner recognition is saved only for correct choices.
export function VillageDiscovery({id,variant,onDone,onExit,adventureId}:{id:string;variant:TargetLocale;adventureId?:string;onDone:()=>void;onExit:()=>void}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const scope=adventureId?{id:adventureId,target_locale:variant}:undefined,silent=useSilent(scope);
 const forest=id.startsWith("forest."),postcard=forest?forestPostcard(id,variant):villagePostcard(id,variant),items=postcard?.words??(forest?forestExpressions(id,variant):villageExpressions(id,variant));
 const [saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);const writeLock=useRef(false);
 const [showFilm,setShowFilm]=useState(false),[deferError,setDeferError]=useState(false);
 const [index,setIndex]=useState(0),[step,setStep]=useState<"teach"|"listen"|"recall"|"compare">("teach"),[audio,setAudio]=useState<AudioState>("idle"),[fallback,setFallback]=useState(false),[choice,setChoice]=useState(""),[entered,setEntered]=useState(""),[recognised,setRecognised]=useState<boolean|null>(null);
 const player=useRef(createCourseAudioPlayer()),item=items[index];
 useEffect(()=>()=>player.current.stop(),[]);
 function stop(){player.current.stop();setAudio("idle");}
 function play(){if(!item)return;if(audio==="playing"){stop();return;}setFallback(false);player.current.play(item.text,variant,setAudio);}
 async function checkChoice(){
 if(writeLock.current||!item||!choice)return;
 const read=fallback||audio==="fallback",correct=choice===item.meaning[n],record=laterDiscoveryItems(id,variant)[index];
 if(adventureId&&record&&correct){
  writeLock.current=true;setSaving(true);setSaveError(false);
  try{await saveDiscoveryRecognition(adventureId,variant,record.id);}catch{setSaveError(true);return;}finally{writeLock.current=false;setSaving(false);}
 }
 stop();setRecognised(read?null:correct);setStep("recall");
 }
 function next(){const record=laterDiscoveryItems(id,variant)[index];if(scope&&record&&recognised!==false&&isSilent(scope)&&!deferSpeech(scope,[record.id])){setDeferError(true);return;}setDeferError(false);stop();setFallback(false);setChoice("");setEntered("");setRecognised(null);if(index+1<items.length){setIndex(i=>i+1);setStep("teach");}else onDone();}
 if(!item)return <button className="secondary" onClick={onExit}>{l("Voltar","Back")}</button>;
 const meanings=[...new Set(items.map(x=>x.meaning[n]))],pivot=index%meanings.length,options=[...meanings.slice(pivot),...meanings.slice(0,pivot)];
 const result=normaliseStudyAnswer(entered)===normaliseStudyAnswer(item.text);
 const audioControl=<RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar","Stop"):l("Ouvir","Listen")} onClick={play}/>;
 if(showFilm)return <Suspense fallback={<p role="status">…</p>}><PostcardScreen slot={id} variant={variant} onClose={()=>setShowFilm(false)}/></Suspense>;
 return <section className="practice expanded-exercise village-discovery">
 <button className="text-button" onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button>
 <progress value={index} max={items.length} aria-label={l("Progresso","Progress")}/>
 {step==="teach"?<><LessonPrompt><p>{postcard?l(...postcard.title):forest?l(...forestDiscoveryTitle(id)):l("Expressões da Vila","Village expressions")}</p>{postcard&&index===0&&<>{variant!=="es-MX"&&<button type="button" onClick={()=>{stop();setShowFilm(true);}}>{l("Assistir ao postal","Watch postcard")}</button>}<p>{l(...postcard.fact)}</p><a href={postcard.source} target="_blank" rel="noreferrer">{l("Fonte cultural","Cultural source")}</a></>}<LessonExpression phrase={item.text} variant={variant} meaning={item.meaning[n]} audio={audioControl}/><Tip>{item.note[n]}</Tip></LessonPrompt><button className="lesson-primary" onClick={()=>{stop();setStep("listen");}}>{l("Experimentar","Try it")}</button></>:step==="listen"?<><LessonPrompt><p>{l("O que você ouviu?","What did you hear?")}</p><div className="audio-row expanded-audio">{audioControl}<Tip>{l("Ouça antes de escolher. Se não puder ouvir, use a alternativa de leitura.","Listen before choosing. If you cannot listen, use the reading alternative.")}</Tip></div>{audio==="fallback"||fallback?<p lang={variant}>{item.text}</p>:null}{audio!=="played"&&!fallback&&<button className="text-button" onClick={()=>{stop();setFallback(true);}}>{l("Ler em vez de ouvir","Read instead of listening")}</button>}</LessonPrompt>
 {(audio==="played"||audio==="fallback"||fallback)&&<><ExerciseChoices options={options.map(x=>({id:x,content:x,lang:locale}))} selected={choice} onSelect={setChoice}/><button className="lesson-primary" disabled={!choice||saving} onClick={()=>void checkChoice()}>{saving?l("Guardando…","Saving…"):l("Verificar","Check")}</button>{saveError&&<p role="alert">{l("Não foi possível guardar. Tente novamente.","Could not save. Try again.")}</p>}</>}</>:step==="recall"?<><LessonFeedback kind={recognised===null?"unassessed":recognised?"correct":"incorrect"} variant={variant} title={recognised===null?l("Prática em leitura","Reading practice"):undefined}>{recognised===false&&item.meaning[n]}</LessonFeedback><LessonPrompt><p>{item.meaning[n]}</p></LessonPrompt><ExerciseAnswer value={entered} onChange={setEntered} label={l("Escreva a expressão","Write the phrase")} lang={variant} maxLength={180} onEnter={()=>setStep("compare")}/><button className="lesson-primary" disabled={!entered.trim()} onClick={()=>setStep("compare")}>{l("Comparar","Compare")}</button></>:<><LessonFeedback kind={result?"correct":"unassessed"} title={result?undefined:l("Compare as respostas","Compare the answers")} variant={variant}><div className="expanded-comparison"><div><small>{l("Sua resposta","Your answer")}</small><p lang={variant}>{entered}</p></div><div><small>{l("Modelo","Model")}</small><p lang={variant}>{item.text}</p></div></div></LessonFeedback>{!silent&&<PronunciationPractice key={id+":"+index} phrase={item.text} variant={variant} itemId={laterDiscoveryItems(id,variant)[index]?.id??id+":"+index} onBefore={stop}/>} {silent&&<Tip>{l("A fala voltará na revisão após o reconhecimento correto.","Speaking returns in review after correct recognition.")}</Tip>}{deferError&&<p role="alert">{l("Não conseguimos guardar a fala pendente.","Could not save deferred speaking.")}</p>}<button className="lesson-primary" onClick={next}>{l("Continuar","Continue")}</button>{recognised===false&&<button type="button" className="secondary" onClick={()=>{setChoice("");setEntered("");setStep("teach");}}>{l("Tentar novamente","Try again")}</button>}</>}
 </section>;
}
