import {SpeechTranscript} from "./SpeechTranscript";
import {useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {support,normaliseStudyAnswer} from "./lib/study/core";
import type {EarlyActivity,StudyMode,TargetLocale} from "./lib/study/core";
import {target} from "./lib/early-island";
import {gradeCompactGreeting} from "./lib/worlds/island/greet-next";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import type {NativeExampleKey} from "./lib/native-examples";
import {StandardLessonTemplate} from "./StandardLessonTemplate";
import type {StandardLessonProps} from "./StandardLessonTemplate";
import {Tip} from "./Tip";
import {playFeedback} from "./lib/sfx";

// A local transport adapter for Studio examples and optional ungraded practice.
// The actual renderer is identical to the learner's; nothing here writes receipts.
export function LocalStandardLesson({activity,variant,mode="practice",lessonId,prompt,help,known,nativeExample,audioLines,supportModel,contextual=false,onObservation,onDone}:{activity:EarlyActivity;variant:TargetLocale;mode?:StudyMode;lessonId?:string;prompt:ReactNode;help?:string;known?:ReadonlySet<string>;nativeExample?:NativeExampleKey;audioLines?:readonly string[];supportModel?:string;contextual?:boolean;onObservation?:(result:"correct"|"incorrect"|"ungraded",readingFallback:boolean)=>void;onDone:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,phrase=target(activity.chunk,variant);
 const [audio,setAudio]=useState<AudioState>("idle"),[answer,setAnswer]=useState(""),[recordingReady,setRecordingReady]=useState(false),[feedback,setFeedback]=useState<StandardLessonProps["feedback"]>();
 const player=useRef(createCourseAudioPlayer()),token=useRef(0),feedbackLock=useRef(false);
 useEffect(()=>()=>{token.current++;player.current.stop();},[]);
 function stop(){token.current++;player.current.stop();setAudio("idle");}
 function play(){stop();const mine=token.current,lines=audioLines?.length?audioLines:[phrase];function next(i:number){player.current.play(lines[i],variant,state=>{if(mine!==token.current)return;if(state==="played"&&i+1<lines.length)next(i+1);else setAudio(state);});}next(0);}
 function submit(value:string){if(feedback||feedbackLock.current)return;const fallback=audio==="fallback";token.current++;player.current.stop();
  if(activity.kind==="discover"||activity.kind==="repeat"){if(value==="skip"||activity.kind==="discover"||recordingReady||value.startsWith("speech:")){feedbackLock.current=true;onDone();}return;}
  const result=gradeCompactGreeting(activity,variant,value);if(result.result==="ungraded")return;feedbackLock.current=true;onObservation?.(result.result,fallback);playFeedback(result.feedback_note==="spelling"?"note":result.result,crypto.randomUUID(),activity.kind==="recall"?"production":"recognition");
  setFeedback({kind:result.feedback_note==="spelling"?"note":result.result==="correct"?"correct":activity.kind==="recall"?"unassessed":"incorrect",phrase:result.corrected_form??phrase,title:result.result==="incorrect"&&activity.kind==="recall"?l("Não conseguimos confirmar. Compare com uma forma possível.","We could not confirm this. Compare with one possible form."):undefined,detail:<>{activity.kind==="recall"&&<p>{l("Sua resposta:","Your answer:")} <span lang={variant}>{value}</span></p>}{contextual&&<p lang={variant}>{audioLines?.map((sentence,i)=>{const start=sentence.toLocaleLowerCase(variant).indexOf(phrase.toLocaleLowerCase(variant));return <span key={i}>{i>0?" ":""}{start<0?sentence:<>{sentence.slice(0,start)}<strong>{sentence.slice(start,start+phrase.length)}</strong>{sentence.slice(start+phrase.length)}</>}</span>;})}</p>}{result.feedback_note==="spelling"&&<p>{l("Confira a grafia no modelo.","Check the spelling in the model.")}</p>}{fallback&&<p>{l("Esta tentativa contou apenas como leitura.","This attempt counted as reading only.")}</p>}{result.result==="incorrect"&&help&&<p>{help}</p>}</>});
 }
 const aliases=[phrase,...(variant.startsWith("es")?activity.chunk.aliasesEs:activity.chunk.aliasesEn)];
 return <StandardLessonTemplate kind={activity.kind} mode={mode} variant={variant} itemId={activity.chunk.id} stepKey={activity.id} phrase={phrase} meaning={support(activity.chunk.meaning,locale)} prompt={<>{prompt}{activity.kind!=="discover"&&help&&<Tip>{help}</Tip>}</>} notes={help} report={{phase:lessonId?.split(".").slice(0,2).join("."),lesson:lessonId,item:activity.id,variant,phrase}} known={known??new Set([activity.chunk.id])} nativeExample={nativeExample} previewNative
 options={activity.options.map(o=>({id:o.id,content:activity.kind==="listen"&&!contextual?support(o.meaning,locale):target(o,variant),lang:activity.kind==="listen"&&!contextual?locale:variant,feedback:feedback?o.id===activity.chunk.id?"correct":o.id===answer?"incorrect":undefined:undefined}))} supportModel={supportModel} listeningText={audioLines?.join(" ")} answer={answer} audio={audio} recordingReady={recordingReady} feedback={feedback} multiline={activity.kind==="recall"} maxLength={240}
 oralRecall={activity.kind==="repeat"&&mode!=="practice"?{aliases,reportUnmatched:true,onAnswer:value=>{if(feedbackLock.current)return;feedbackLock.current=true;if(value==="speech:unknown"){onDone();return;}const text=value.replace(/^speech:/,""),correct=aliases.some(x=>normaliseStudyAnswer(x)===normaliseStudyAnswer(text));if(correct)playFeedback("correct",crypto.randomUUID(),"production");setFeedback({kind:correct?"correct":"unassessed",detail:<><SpeechTranscript text={text} variant={variant}/><p>{l("A transcrição não é nota de pronúncia.","A transcript is not a pronunciation score.")}</p></>});}}:undefined}
 onPlay={play} onStop={stop} onText={()=>{stop();setAudio("fallback");}} onAnswer={setAnswer} onRecordingReady={setRecordingReady} onSubmit={submit} onContinue={onDone} onRetry={()=>{feedbackLock.current=false;stop();setAnswer("");setFeedback(undefined);}}/>;
}
