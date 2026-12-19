import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import type {ActivityKind,StudyMode,TargetLocale} from "./lib/study/core";
import type {AudioState} from "./lib/speech";
import type {ContentReportContext} from "./lib/content-report";
import type {NativeExampleKey} from "./lib/native-examples";
import type {LessonOralBetaTask} from "./lib/lesson-oral-beta";
import type {ExerciseOption} from "./ExerciseControls";
import {ExerciseAnswer,ExerciseChoices} from "./ExerciseControls";
import {LessonPrompt,LessonExpression} from "./LessonPrompt";
import {LessonChunkExamples} from "./ChunkSwitcher";
import {LessonFeedback} from "./LessonFeedback";
import {RoundAudioButton} from "./RoundAudioButton";
import {PronunciationPractice} from "./PronunciationPractice";
import {GreetingSpeechCheck} from "./GreetingSpeechCheck";
import {Tip} from "./Tip";
import {standardLessonState} from "./lib/standard-lesson-template";

type Feedback={kind:"correct"|"incorrect"|"note"|"unassessed";phrase?:string;title?:string;detail?:ReactNode};
type OralRecall={reportUnmatched?:boolean;aliases:readonly string[];judge?:(text:string)=>"correct"|"incorrect"|"inconclusive"|"unassessed";onAnswer:(answer:string)=>void};
export type StandardLessonProps={
 kind:ActivityKind;mode:StudyMode;variant:TargetLocale;itemId:string;stepKey:string;phrase:string;
 meaning?:string;prompt?:ReactNode;notes?:ReactNode;report?:ContentReportContext;
 nativeExample?:NativeExampleKey;previewNative?:boolean;known?:ReadonlySet<string>;
 example?:{phrase:string;meaning?:string;audio:AudioState;onPlay:()=>void;onStop:()=>void};reading?:boolean;listeningText?:string;supportModel?:string;options?:readonly ExerciseOption[];answer:string;audio:AudioState;
 busy?:boolean;silent?:boolean;recordingReady?:boolean;oralBetaTask?:LessonOralBetaTask;oralRecall?:OralRecall;speechContext?:"guided-application";
 feedback?:Feedback;diagnostic?:boolean;multiline?:boolean;maxLength?:number;
 onPlay:()=>void;onStop:()=>void;onText:()=>void;onAnswer:(answer:string)=>void;
 onRecordingReady?:(ready:boolean)=>void;onSubmit:(answer:string)=>void;onContinue:()=>void;onRetry?:()=>void;
};
// The only standard lesson renderer. Controllers supply authored content, state and
// receipt callbacks; neither a world nor a locale owns an alternate exercise UI.
export function StandardLessonTemplate(p:StandardLessonProps){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const {kind,mode,variant,phrase,audio,answer,busy=false,silent=false,recordingReady=false,feedback}=p;
 const view=standardLessonState({kind,mode,audio,answer,busy,silent,recordingReady,feedback:!!feedback});
 const listen=<RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir","Listen")} disabled={busy||!!feedback} onClick={audio==="playing"?p.onStop:p.onPlay}/>;
 const independent=kind==="repeat"&&mode!=="practice";
 return <>
 <LessonPrompt report={p.report}>{p.prompt}
 {p.reading&&<p className="greeting-reading-text" lang={variant}>{phrase}</p>}
 {p.supportModel&&<LessonExpression phrase={p.supportModel} variant={variant}/>}
 {view.showModel&&<LessonExpression phrase={kind==="listen"?p.listeningText??phrase:phrase} variant={variant} meaning={view.showMeaning?p.meaning:undefined} audio={kind==="discover"?listen:undefined} notes={kind==="discover"?p.notes:undefined} nativeExample={view.explore?p.nativeExample:undefined} previewNative={p.previewNative} onNativeOpen={p.onStop}/>}
 {view.explore&&p.example&&<div className="notice"><small>{l("Exemplo de uso","Example in use")}</small><p lang={variant}>{p.example.phrase}</p>{p.example.meaning&&<p>{p.example.meaning}</p>}<RoundAudioButton kind="play" active={p.example.audio==="playing"} label={p.example.audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir exemplo","Listen to example")} onClick={p.example.audio==="playing"?p.example.onStop:p.example.onPlay}/></div>}
 {view.explore&&p.known&&<LessonChunkExamples chunk={p.itemId} variant={variant} known={p.known} onBefore={p.onStop}/>}
 </LessonPrompt>
 {view.listen&&listen}
 {view.textAlternative&&<button type="button" className="text-button" disabled={busy} onClick={p.onText}>{l("Não posso ouvir agora","I can't listen now")}</button>}
 {view.textFallback&&<Tip kind="info">{l("Alternativa em texto, sem evidência de escuta.","Text alternative, not listening evidence.")}</Tip>}
 {view.record&&p.oralRecall&&<GreetingSpeechCheck key={"speech:"+p.stepKey} compact variant={variant} aliases={p.oralRecall.aliases} judge={p.oralRecall.judge} reportUnmatched={p.oralRecall.reportUnmatched} onAnswer={p.oralRecall.onAnswer} onBefore={p.onStop} disabled={busy}/>}
 {view.record&&!p.oralRecall&&<PronunciationPractice key={p.stepKey} independent={independent} assessmentTask={independent&&p.speechContext!=="guided-application"} phrase={phrase} variant={variant} itemId={p.itemId} oralBetaTask={p.oralBetaTask} disabled={busy} onRecordingReady={p.onRecordingReady} onBefore={p.onStop}/>}
 {view.choices&&<ExerciseChoices options={p.options??[]} selected={answer} disabled={busy||!!feedback} onSelect={p.onAnswer}/>}
 {kind==="recall"&&<ExerciseAnswer label={l("Sua resposta","Your answer")} lang={variant} value={answer} maxLength={p.maxLength??120} multiline={p.multiline} disabled={busy||!!feedback} onChange={p.onAnswer} onEnter={()=>{if(view.canSubmit)p.onSubmit(answer);}}/>}
 {feedback?<><LessonFeedback audio={kind==="listen"||kind==="repeat"} kind={feedback.kind} variant={variant} phrase={feedback.phrase??phrase} title={feedback.title}>{feedback.detail}</LessonFeedback>{p.onRetry&&feedback.kind!=="correct"&&<button className="secondary" disabled={busy} onClick={p.onRetry}>{l("Tentar novamente","Try again")}</button>}<button className="lesson-primary" disabled={busy} onClick={p.onContinue}>{l("Continuar","Continue")}</button></>:<>
 {view.skipSpeech&&<button type="button" className="text-button speech-skip-link" disabled={busy} onClick={()=>p.onSubmit("skip")}>{l("Não posso gravar agora","I can't record right now")}</button>}
 <button className="lesson-primary" disabled={!view.canSubmit} data-sfx={view.graded&&mode==="practice"?"none":undefined} data-haptic={view.graded&&mode==="practice"?"none":undefined} onClick={()=>p.onSubmit(view.graded?answer:"continue")}>{kind==="repeat"?p.speechContext==="guided-application"?l("Já tentei","I've tried"):independent?l("Concluir fala","Finish speaking"):l("Já pratiquei","I've practised"):view.graded&&mode==="practice"?l("Verificar","Check"):l("Continuar","Continue")}</button>
 {p.diagnostic&&view.graded&&<button className="secondary" disabled={busy} onClick={()=>p.onSubmit("__unknown__")}>{l("Ainda não sei","I don't know yet")}</button>}
 </>}
 </>;
}
