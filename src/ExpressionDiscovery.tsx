import {RoundAudioButton} from "./RoundAudioButton";
import {ExerciseChoices} from "./ExerciseControls";
import {LessonNativeExample} from "./LessonNativeExample";
import {ReportFlag} from "./ReportFlag";
import {nativeClipFor} from "./lib/native-examples";
import {OptionalDiscoveryFrame,DiscoveryFinish} from "./OptionalDiscoveryFrame";
import type {DiscoveryScene} from "./OptionalDiscoveryFrame";
import {OptionalPostcard} from "./OptionalPostcard";
import {markDiscoveryCompleted} from "./lib/discovery-completion";
import {useSilent} from "./SilentMode";
import {deferSpeech,isSilent} from "./lib/silent-mode";
import {Tip} from "./Tip";
import {gradeWritten} from "./lib/written-answer";
import {ExerciseAnswer} from "./ExerciseControls";
import {stableChoices} from "./lib/adaptive-study";
import {extraChoiceSet,isPostcard,postcardSource} from "./lib/expression-extras";
import {PronunciationPractice} from "./PronunciationPractice";
import type {TargetLocale} from "./lib/early-island";
import {useActiveStudy} from "./lib/use-daily-journey";
import {saveDiscoveryRecognition} from "./lib/discovery-receipt";
import {extraItemId} from "./lib/expression-extras";
import {syncDaily} from "./lib/journey-sync";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {useEffect,useRef,useState} from "react";

import type {ExtraStage,ExtraItem} from "./lib/expression-extras";
import {extraItems,markExtraVisited} from "./lib/expression-extras";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";


import {createCourseAudioPlayer} from "./lib/course-audio";
import {playFeedback,playSfxOnce} from "./lib/sfx";
import type {AudioState} from "./lib/speech";

type Pair=readonly [string,string];
type DiscoveryItem=ExtraItem&{id:string};
type Choice={id:string;text:Pair;correct:boolean};
type Scope={id:string;target_locale:TargetLocale};
type VocabularyProps={id:string;title:Pair;items:readonly DiscoveryItem[];variant:TargetLocale;scope?:Scope;scene?:DiscoveryScene;postcard?:boolean;source?:string;fact?:Pair;native?:boolean;writeRecall?:boolean;soundOnly?:boolean;choices?:(index:number)=>readonly Choice[];onComplete?:()=>void;onExit:()=>void;onFinish?:()=>void};
// Island, Village and Forest vocabulary/postcards use the same teaching engine.
// Language-specific content, media and (when authored) an additional written recall are data.
export function ExpressionDiscovery({adventure,stage,onExit}:{adventure:Adventure;stage:ExtraStage;onExit:()=>void}){
 const variant=adventure.target_locale as TargetLocale;
 const scene=({"island.extra.01":"hidden-greeting","island.extra.02":"kindness-fountain","island.postcard.01":"visit-postcard","island.postcard.02":"coast-postcard"} as Record<string,string>)[stage.id];
 return <VocabularyDiscovery id={stage.id} title={stage.title} variant={variant} scope={{id:adventure.id,target_locale:variant}} items={extraItems(stage,variant).map((item,i)=>({...item,id:extraItemId(stage,variant,i)}))} native scene={scene?{light:`/worlds/01-island/discoveries/${scene}-light.webp`,dark:`/worlds/01-island/discoveries/${scene}-dark.webp`}:undefined} postcard={isPostcard(stage.id)} source={postcardSource(stage.id,variant)} choices={i=>extraChoiceSet(stage,i,variant)} onComplete={()=>markExtraVisited(adventure,stage.id)} onExit={onExit}/>;
}
export function VocabularyDiscovery({id,title,items,variant,scope,scene,postcard=false,source,fact,native=false,writeRecall=false,soundOnly=false,choices,onComplete,onExit,onFinish}:VocabularyProps){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const [index,setIndex]=useState(0),[mode,setMode]=useState<"learn"|"try"|"write"|"compare"|"speak"|"done">("learn"),[wrong,setWrong]=useState(false),[audio,setAudio]=useState<AudioState>("idle"),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
 const [filmIntro,setFilmIntro]=useState(postcard&&variant!=="es-MX"),[showFilm,setShowFilm]=useState(false),[entered,setEntered]=useState(""),[deferError,setDeferError]=useState(false);
 const [responded,setResponded]=useState(false),silent=useSilent(scope);
 const current=items[index],lateFriend=id==="island.extra.02"&&index===0&&variant.startsWith("en");
 const encounter=useRef(crypto.randomUUID()),[retryChoice,setRetryChoice]=useState(0),[videoFailed,setVideoFailed]=useState<string|null>(null),pending=useRef(false);
 useActiveStudy(scope??{id:"studio-preview",target_locale:variant},!!scope&&mode!=="done"&&!saving);
 useEffect(()=>()=>{if(scope)void syncDaily(scope).catch(()=>{});},[scope?.id,variant]);
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 const example=native&&current?{phase:id,chunk:current.id,variant,phrase:current.phrase}:null;
 const cancelAuto=useAutoPlayback(current&&mode==="learn"&&!showFilm&&!filmIntro?id+":"+index:null,true,()=>{if(current)player.current.play(current.phrase,variant,s=>setAudio(s==="fallback"?"idle":s));},()=>{player.current.stop();setAudio("idle");});
 function stop(){cancelAuto();player.current.stop();setAudio("idle");}
 function advance(){if(!current)return;if(scope&&!soundOnly&&isSilent(scope)&&!deferSpeech(scope,[current.id])){setDeferError(true);return;}setDeferError(false);setVideoFailed(null);stop();setWrong(false);setEntered("");if(index+1<items.length){setIndex(index+1);setMode("learn");}else{if(scope){markDiscoveryCompleted(scope,id);onComplete?.();void syncDaily(scope).catch(()=>{});}setMode("done");}}
 async function attempt(correct:boolean){if(pending.current||mode!=="try"||!current)return;if(!correct){setWrong(true);setMode("learn");setRetryChoice(x=>x+1);playFeedback("incorrect",id+":"+index+":"+Date.now());return;}pending.current=true;setSaving(true);setSaveError(false);stop();try{
  if(scope&&!soundOnly)await saveDiscoveryRecognition(scope.id,variant,current.id,native?8:4);
  playFeedback("correct",encounter.current+":"+index);setMode(writeRecall?"write":"speak");
 }catch{setSaveError(true);}finally{pending.current=false;setSaving(false);}}
 if(!current)return <OptionalDiscoveryFrame title={title[n]} onExit={onExit}><button onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button></OptionalDiscoveryFrame>;
 if(filmIntro)return <OptionalDiscoveryFrame title={title[n]} kind="postcard" scene={scene} prompt={id==="island.postcard.01"&&variant==="es-ES"?l("Encontrei um postal sobre uma visita no México! Vamos conhecer um pouco da cultura de lá?","I found a postcard about a visit in Mexico! Shall we explore a little of its culture?"):l("Encontrei um postal! Vamos ver o que ele tem para nos mostrar?","I found a postcard! Shall we see what it has to show us?")} onExit={onExit}><button type="button" onClick={()=>{stop();setFilmIntro(false);setShowFilm(true);}}>{l("Continuar","Continue")}</button></OptionalDiscoveryFrame>;
 if(showFilm)return <OptionalPostcard slot={id} variant={variant} onClose={()=>setShowFilm(false)} onContinue={()=>{setShowFilm(false);setMode("learn");}}/>;
 const media=mode==="learn"&&example&&!videoFailed&&nativeClipFor(example)?<LessonNativeExample key={example.chunk} example={example} onOpen={stop} onUnavailable={asset=>setVideoFailed(asset??"native:"+example.chunk)}/>:scene&&example?<div className="reported-media"><div className="optional-scene" aria-hidden="true"/><ReportFlag kind="image" asset={"extra-scene:"+id} where={{...example,item:example.chunk}} className="report-media-corner"/></div>:undefined;
 const prompt=mode==="done"?soundOnly?l("Muito bem! Volte quando quiser experimentar esses sons.","Well done! Come back whenever you fancy practising these sounds."):l("Você encontrou novas expressões! Experimente usá-las quando surgir a ocasião.","You've found new expressions! Try using them when the occasion arises."):mode==="learn"?soundOnly?l("Ouça como esta frase soa.","Listen to how this sentence sounds."):current.context[n]:mode==="speak"?l("Experimente dizer a expressão.","Try saying the expression."):mode==="write"?l("Agora escreva a expressão.","Now write the phrase."):mode==="compare"?l("Compare sua resposta com o modelo.","Compare your answer with the model."):l("O que esta expressão comunica nesta situação?","What does this expression communicate in this situation?");
 const options=choices?.(index)??[{id:"meaning",text:current.meaning,correct:true},...items.filter((x,i)=>i!==index&&x.meaning[n]!==current.meaning[n]).filter((x,i,a)=>a.findIndex(y=>y.meaning[n]===x.meaning[n])===i).map((x,i)=>({id:"contrast-"+i,text:x.meaning,correct:false}))];
 return <OptionalDiscoveryFrame title={title[n]} kind={soundOnly?"sound":postcard?"postcard":"expression"} scene={scene} media={media} index={index} total={items.length} prompt={prompt} done={mode==="done"} onExit={onExit}>
 {videoFailed&&example&&<ReportFlag kind="video" asset={videoFailed} where={{...example,item:example.chunk}} unavailable label className="report-failed-media"/>}
 {mode==="done"?<DiscoveryFinish id={id} scopeKey={scope?.id??"preview"} onFinish={onFinish??onExit}>{scope&&!soundOnly&&<p className="notice">{l("Expressões guardadas na mochila.","Phrases saved in your backpack.")}</p>}</DiscoveryFinish>:<>

 {postcard&&mode==="learn"&&index===0&&fact&&<Tip>{fact[n]}{source&&<a href={source} target="_blank" rel="noopener noreferrer">{l("Fonte cultural","Cultural source")}</a>}</Tip>}
 {(mode==="learn"||mode==="try")&&<><div className="extra-phrase" lang={variant}>{current.phrase}</div><RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir expressão","Listen to phrase")} onClick={()=>{if(audio==="playing")stop();else{stop();player.current.play(current.phrase,variant,setAudio);}}}/>{audio==="fallback"&&<p role="status">{l("Áudio indisponível. Continue pela leitura.","Audio unavailable. Continue by reading.")}</p>}</>}
 {lateFriend&&<div className="notice"><span aria-hidden="true" style={{fontSize:"2rem"}}>🐇</span> <strong lang="en">Sorry I’m late!</strong> <span>{l("Desculpe pelo atraso!","")}</span>{mode==="learn"&&!responded?<button type="button" onClick={()=>{stop();setResponded(true);player.current.play(current.phrase,variant,setAudio);}}>{l("Responder","Reply")} · {current.phrase}</button>:responded&&<p lang="en">🐇 Thanks!</p>}</div>}
 {mode==="learn"?<>{wrong&&<p role="status" className="notice">{l("Vamos olhar o significado mais uma vez e tentar de novo.","Let’s look at the meaning once more and try again.")}</p>}<strong>{current.meaning[n]}</strong>{current.note[n]&&<p className="hint">{current.note[n]}</p>}{source&&!fact&&<Tip><a href={source} target="_blank" rel="noopener noreferrer">{l("Fonte cultural","Cultural source")}</a></Tip>}<button onClick={()=>{setWrong(false);stop();setMode(soundOnly?"speak":"try");}}>{l("Experimentar","Try it")}</button></>:mode==="speak"?<><div className="extra-phrase" lang={variant}>{current.phrase}</div>{!silent&&<PronunciationPractice key={id+":"+index} phrase={current.phrase} variant={variant} itemId={current.id} onBefore={stop}/>} {silent&&<Tip>{soundOnly?l("Você pode voltar para praticar a fala quando quiser.","You can come back to practise speaking whenever you like."):l("A fala voltará na revisão após o reconhecimento correto.","Speaking returns in review after correct recognition.")}</Tip>}{deferError&&<p role="alert">{l("Não conseguimos guardar a fala pendente.","Could not save deferred speaking.")}</p>}<button type="button" onClick={advance}>{l("Continuar","Continue")}</button></>:mode==="write"?<><p>{current.meaning[n]}</p><ExerciseAnswer value={entered} onChange={setEntered} label={l("Escreva a expressão","Write the phrase")} lang={variant} maxLength={180} onEnter={()=>{if(entered.trim())setMode("compare");}}/><button disabled={!entered.trim()} onClick={()=>setMode("compare")}>{l("Comparar","Compare")}</button></>:mode==="compare"?<><div className="expanded-comparison"><div><small>{l("Sua resposta","Your answer")}</small><p lang={variant}>{entered}</p></div><div><small>{l("Modelo","Model")}</small><p lang={variant}>{current.phrase}</p></div></div>{gradeWritten(entered,[current.phrase],{locale:variant}).result==="correct"&&<p role="status">{l("Muito bem!","Well done!")}</p>}<button onClick={()=>setMode("speak")}>{l("Continuar","Continue")}</button></>:<>{(()=>{const set=stableChoices([...options],encounter.current+":"+index+":"+retryChoice);return <ExerciseChoices ordered options={set.map(choice=>({id:String(choice.id),content:choice.text[n]}))} selected="" disabled={saving} onSelect={choiceId=>void attempt(!!set.find(x=>String(x.id)===choiceId)?.correct)}/>;})()}{saveError&&<p role="alert">{l("Não conseguimos guardar a resposta. Toque na opção correta para tentar novamente.","Could not save your answer. Tap the correct option to retry.")}</p>}{saving&&<p role="status">{l("Guardando…","Saving…")}</p>}<button className="text-button" disabled={saving} onClick={()=>{setWrong(false);setMode("learn");}}>{l("Ver explicação","See explanation")}</button></>}
 </>}
 </OptionalDiscoveryFrame>;
}
