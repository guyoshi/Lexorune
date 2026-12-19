import {phraseWaveform} from "./lib/audio-waveform";
import {playFeedback} from "./lib/sfx";
import {LexoAudioFeedback} from "./LexoAudioFeedback";
import {useSilent} from "./SilentMode";
import {deferSpeech} from "./lib/silent-mode";
import type {SilentScope} from "./lib/silent-mode";
import {lessonDialogueRole} from "./lib/dialogue-casting";
import {dialogueExerciseId} from "./lib/worlds/island/lesson-enrichment";
import {ExerciseChoices} from "./ExerciseControls";
import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {ApplicationScene} from "./ApplicationScene";
import {Tip} from "./Tip";
import {LessonPrompt} from "./LessonPrompt";
import "./lesson-guidance.css";
import {RuneIcon} from "./RuneIcon";
import {SpeechRecallCheck} from "./SpeechRecallCheck";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {dialogueChunk,dialoguePlan,dialogueTurn,dialogueAliases,dialogueIntent,conversationObservation,turnAvailable} from "./lib/worlds/island/reference-dialogues";
import {referenceDialogueScene} from "./lib/worlds/island/reference-lessons";
import {useUi} from "./lib/i18n";
import {support} from "./lib/study/core";
import type {TargetLocale} from "./lib/study/core";
import {target} from "./lib/early-island";
type Observation={kind:"speaking"|"listening"|"reading";result:"correct"|"incorrect"|"unassessed"};
export function ReferenceDialogue({lessonId,variant,onDone,knownItems,speakerName,silentScope}:{lessonId:string;variant:TargetLocale;onDone:()=>void;knownItems?:readonly string[];speakerName?:string;silentScope?:SilentScope}){
 const silent=useSilent(silentScope),[deferError,setDeferError]=useState(false);
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,plan=dialoguePlan(lessonId,variant);
 const [repertoire]=useState(()=>knownItems?new Set(knownItems.filter(id=>plan.known.has(id))):plan.known),[turnIndices]=useState(()=>plan.turns.flatMap((t,i)=>turnAvailable(t,variant,repertoire)?[i]:[])),turns=turnIndices.map(i=>plan.turns[i]);
 const [index,setIndex]=useState(0),[flash,setFlash]=useState<"correct"|"incorrect"|"note"|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle"),[results,setResults]=useState<Observation[]>([]),[previousAnswer,setPreviousAnswer]=useState<string|undefined>();
 const [modelProgress,setModelProgress]=useState<number|null>(null),[modelPeaks,setModelPeaks]=useState<number[]|null>(null);
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false);
 useEffect(()=>()=>player.current.stop(),[]);
 useEffect(()=>{locked.current=false;},[index]);
 const original=turns[index],candidate=original?dialogueTurn(lessonId,turnIndices[index],variant,previousAnswer):undefined,turn=candidate&&turnAvailable(candidate,variant,repertoire)?candidate:original,scene=referenceDialogueScene(lessonId);
 const initiative=turn?.kind==="speak"&&turn.audio.length===0;
 const phrases=turn?.audio.map(id=>target(dialogueChunk(id,variant),variant))??[];
 const aliases=turn?.kind==="speak"?turn.answers.filter(id=>repertoire.has(dialogueChunk(id,variant).id)).flatMap(id=>[...dialogueAliases(id,variant),target(dialogueChunk(id,variant),variant)]):[];
 function play(){if(audio==="playing"){player.current.stop();setAudio("idle");return;}setAudio("playing");const next=(i:number)=>player.current.play(phrases[i],variant,state=>{if(state==="played"&&i+1<phrases.length)next(i+1);else setAudio(state);},1,lessonDialogueRole(lessonId),{onProgress:setModelProgress,onWaveform:setModelPeaks});if(phrases.length)next(0);}
 function advance(result:Observation["result"],kind:Observation["kind"],answer?:string){if(locked.current)return;locked.current=true;player.current.stop();setFlash(kind==="speaking"&&result!=="unassessed"?null:result==="correct"?"correct":result==="incorrect"?"incorrect":"note");if(kind!=="speaking"||result==="unassessed")playFeedback(result==="correct"?"correct":result==="incorrect"?"incorrect":"note","dialogue:"+index,kind==="speaking"?"production":"recognition");if(index===0&&result==="correct"&&kind==="speaking"&&answer)setPreviousAnswer(answer);setResults(old=>[...old,{kind,result}]);setAudio("idle");setModelProgress(null);setModelPeaks(null);setIndex(i=>i+1);}
 const model={levels:modelPeaks??phraseWaveform(phrases.join(" ")),progress:modelProgress,active:audio==="playing",label:audio==="playing"?l("Parar áudio","Stop audio"):audio==="played"?l("Ouvir novamente","Listen again"):l("Ouvir interlocutor","Listen to speaker"),onPlay:play};
 if(!turn)return <>{flash&&<LexoAudioFeedback key={index} kind={flash==="note"?"unassessed":flash??"unassessed"} temporary={flash==="correct"}>{flash==="correct"?l("Certo!","Correct!"):flash==="incorrect"?l("Quase. Vamos seguir.","Almost. Let’s move on."):l("Sem avaliação. Vamos seguir.","Not assessed. Let’s move on.")}</LexoAudioFeedback>}{!turns.length&&<p role="status">{l("Ainda não há repertório suficiente para esta conversa.","Not enough learnt material for this conversation yet.")}</p>}<p role="status">{l("Interações verificadas","Verified interactions")}: {results.filter(r=>r.result==="correct"&&r.kind!=="reading").length}/{turns.length}</p><Tip>{l("Sem avaliação oral","Without oral assessment")}: {results.filter(r=>r.result==="unassessed"||r.kind==="reading").length}. {l("Reconhecimento de fala não é uma nota de pronúncia.","Speech recognition is not a pronunciation score.")}</Tip><button onClick={onDone}>{l("Continuar","Continue")}</button></>;
 return <div data-exercise-template={dialogueExerciseId(lessonId)}><ApplicationScene id={scene} compact reportContext={{phase:lessonId.split(".").slice(0,2).join("."),lesson:lessonId,item:"dialogue-"+index,variant}}/><progress value={index} max={turns.length} aria-label={l("Progresso da conversa","Conversation progress")}/><LessonPrompt report={{phase:lessonId.split(".").slice(0,2).join("."),lesson:lessonId,item:"dialogue-"+index,variant}}><p>{support(turn.cue,locale)}</p>{turn.kind==="speak"&&!initiative&&<p>{l("Pense na situação, não numa tradução.","Think about the situation, not a translation.")}</p>}</LessonPrompt>
 {!initiative&&<div className="lesson-interlocutor"><RuneIcon name="user"/><strong>{speakerName??l("Interlocutor","Speaker")}</strong></div>}
 {turn.kind==="speak"&&!silent?<SpeechRecallCheck compact reviewBeforeAdvance key={index} variant={variant} aliases={aliases} model={initiative?undefined:model} recordEnabled={initiative||audio==="played"||audio==="fallback"} onBefore={()=>player.current.stop()} judge={text=>dialogueIntent(turn,variant,text,repertoire)} onAnswer={a=>{const text=a.slice("speech:".length),checked=conversationObservation(a,audio==="played",initiative,dialogueIntent(turn,variant,text,repertoire));advance(checked.result,checked.kind,checked.result==="correct"?text:undefined);}}/>:!initiative&&<div className="audio-row"><RoundAudioButton kind="play" active={model.active} label={model.label} onClick={model.onPlay}/></div>}
 {audio==="fallback"&&<p role="status">{l("Sem áudio: conta apenas como leitura.","No audio: counts as reading only.")} <span lang={variant}>{phrases.join(" ")}</span></p>}
 {(initiative||audio==="played"||audio==="fallback")&&(turn.kind==="listen"?<ExerciseChoices options={turn.choices.map((choice,i)=>({id:String(i),content:choice}))} selected="" onSelect={id=>advance(Number(id)===turn.correct?"correct":"incorrect",audio==="played"?"listening":"reading")}/>:null)}
 {flash&&<LexoAudioFeedback key={index} kind={flash==="note"?"unassessed":flash??"unassessed"} temporary={flash==="correct"}>{flash==="correct"?l("Certo!","Correct!"):flash==="incorrect"?l("Quase. Vamos seguir.","Almost. Let’s move on."):l("Sem avaliação. Vamos seguir.","Not assessed. Let’s move on.")}</LexoAudioFeedback>}
 {deferError&&<p role="alert">{l("Não conseguimos salvar a fala pendente.","Could not save deferred speaking.")}</p>}<button className="text-button speech-skip-link" onClick={()=>{if(turn.kind==="speak"&&silentScope){const id=turn.answers.map(x=>dialogueChunk(x,variant).id).find(x=>repertoire.has(x));if(id&&!deferSpeech(silentScope,[id])){setDeferError(true);return;}}setDeferError(false);advance("unassessed",turn.kind==="listen"?"listening":"speaking");}}>{turn.kind==="speak"?l("Não posso gravar agora","I can't record right now"):l("Pular sem avaliar","Skip without assessment")}</button></div>;
}
