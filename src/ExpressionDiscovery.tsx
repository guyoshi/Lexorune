import {RoundAudioButton} from "./RoundAudioButton";
import {ExerciseChoices} from "./ExerciseControls";
import {LessonNativeExample} from "./LessonNativeExample";
import {ReportFlag} from "./ReportFlag";
import {nativeClipFor} from "./lib/native-examples";
import {BackIcon} from "./BackIcon";
import {stableChoices} from "./lib/adaptive-study";
import {extraChoiceSet,isPostcard,postcardSource} from "./lib/expression-extras";
import {PronunciationPractice} from "./PronunciationPractice";
import type {TargetLocale} from "./lib/early-island";
import {useActiveStudy} from "./lib/use-daily-journey";
import {supabase} from "./lib/supabase";
import {extraItemId} from "./lib/expression-extras";
import {syncDaily} from "./lib/journey-sync";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {lazy,Suspense,useEffect,useRef,useState} from "react";
import type {CSSProperties} from "react";
import type {ExtraStage} from "./lib/expression-extras";
import {extraItems,markExtraVisited} from "./lib/expression-extras";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {playFeedback,playSfxOnce} from "./lib/sfx";
import type {AudioState} from "./lib/speech";
const PostcardScreen=lazy(()=>import("./PostcardScreen").then(m=>({default:m.PostcardScreen})));
// Optional encounter: actual recognition receipts enter shared review, never core approval.
export function ExpressionDiscovery({adventure,stage,onExit}:{adventure:Adventure;stage:ExtraStage;onExit:()=>void}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt,items=extraItems(stage,adventure.target_locale);
 const [index,setIndex]=useState(0),[mode,setMode]=useState<"learn"|"try"|"speak"|"done">("learn"),[wrong,setWrong]=useState(false),[audio,setAudio]=useState<AudioState>("idle"),[saved,setSaved]=useState(true),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(false);
 const [showFilm,setShowFilm]=useState(false);
 const [responded,setResponded]=useState(false);
 const lateFriend=stage.id==="island.extra.02"&&index===0&&adventure.target_locale.startsWith("en");
 const encounter=useRef(crypto.randomUUID()),[retryChoice,setRetryChoice]=useState(0),[videoFailed,setVideoFailed]=useState<string|null>(null);
 const pending=useRef(false);useActiveStudy(adventure,mode!=="done"&&!saving);
 useEffect(()=>()=>{void syncDaily(adventure).catch(()=>{});},[adventure.id,adventure.target_locale]);
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 const current=items[index],postcard=isPostcard(stage.id),source=postcardSource(stage.id,adventure.target_locale);
 const scene=({"island.extra.01":"hidden-greeting","island.extra.02":"kindness-fountain","island.postcard.01":"visit-postcard","island.postcard.02":"coast-postcard"} as Record<string,string>)[stage.id];
 const example=current?{phase:stage.id,chunk:extraItemId(stage,adventure.target_locale,index),variant:adventure.target_locale as TargetLocale,phrase:current.phrase}:null;
 const sceneStyle=scene?{"--extra-light":`url(/worlds/01-island/discoveries/${scene}-light.webp)`,"--extra-dark":`url(/worlds/01-island/discoveries/${scene}-dark.webp)`} as CSSProperties:undefined;
 const cancelAuto=useAutoPlayback(current&&mode==="learn"&&!showFilm?stage.id+":"+index:null,true,()=>{if(current)player.current.play(current.phrase,adventure.target_locale,s=>setAudio(s==="fallback"?"idle":s));},()=>{player.current.stop();setAudio("idle");});
 function advance(){setVideoFailed(null);player.current.stop();setAudio("idle");setWrong(false);if(index+1<items.length){setIndex(index+1);setMode("learn");}else{markExtraVisited(adventure,stage.id);setSaved(true);setMode("done");void syncDaily(adventure).catch(()=>{});playSfxOnce("discovery",adventure.id+":"+stage.id);}}
 async function attempt(correct:boolean){if(pending.current||mode!=="try")return;if(!correct){setWrong(true);setMode("learn");setRetryChoice(x=>x+1);playFeedback("incorrect",stage.id+":"+index+":"+Date.now());return;}pending.current=true;setSaving(true);setSaveError(false);cancelAuto();player.current.stop();try{if(!supabase)throw Error("offline");const item_id=extraItemId(stage,adventure.target_locale,index);
 // A deterministic UUID makes the first correct observation idempotent on every device.
 const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("lexorune:extra:first:"+adventure.id+":"+item_id)));bytes[6]=(bytes[6]&15)|80;bytes[8]=(bytes[8]&63)|128;const hex=[...bytes.slice(0,16)].map(b=>b.toString(16).padStart(2,"0")).join(""),id=hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20);
 const payload={id,adventure_id:adventure.id,target_locale:adventure.target_locale,route_version:"0.1.0",item_id,modality:"recognition",result:"correct"};let receipt=await supabase.from("lesson_review_attempts").insert(payload).select("id,item_id,result").single();if(receipt.error)receipt=await supabase.from("lesson_review_attempts").select("id,item_id,result").eq("id",id).single();if(receipt.error||receipt.data?.id!==id||receipt.data.item_id!==item_id||receipt.data.result!=="correct")throw Error("receipt");
 playFeedback("correct",id);setMode("speak");}catch{setSaveError(true);}finally{pending.current=false;setSaving(false);}}
 if(!current)return <button onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button>;
 if(showFilm)return <Suspense fallback={<p role="status">…</p>}><PostcardScreen slot={stage.id} variant={adventure.target_locale} onClose={()=>setShowFilm(false)}/></Suspense>;
 return <section className="expression-discovery practice" style={sceneStyle}><button className="corner-exit back-chevron" aria-label={l("Voltar ao mapa","Back to map")} onClick={onExit}><BackIcon/></button><span className="eyebrow">{postcard?l("Postal cultural","Cultural postcard"):l("Descoberta opcional","Optional discovery")}</span><h2 id="heading">{stage.title[n]}</h2>{mode==="learn"&&example&&!videoFailed&&nativeClipFor(example)?<LessonNativeExample key={example.chunk} example={example} onOpen={()=>{cancelAuto();player.current.stop();setAudio("idle");}} onUnavailable={asset=>setVideoFailed(asset??"native:"+example.chunk)}/>:scene&&<div className="reported-media"><div className="optional-scene" aria-hidden="true"/>{example&&<ReportFlag kind="image" asset={"extra-scene:"+stage.id} where={{...example,item:example.chunk}} className="report-media-corner"/>}</div>}{videoFailed&&example&&<ReportFlag kind="video" asset={videoFailed} where={{...example,item:example.chunk}} unavailable label className="report-failed-media"/>}
 {postcard&&mode==="learn"&&index===0&&adventure.target_locale!=="es-MX"&&<button type="button" onClick={()=>{cancelAuto();player.current.stop();setShowFilm(true);}}>{l("Assistir ao postal","Watch postcard")}</button>}
 {mode==="done"?<><RuneCompanion face="excited" say={l("Você encontrou novas expressões! Experimente usá-las quando surgir a ocasião.","You've found new expressions! Try using them when the occasion arises.")}/><p className="notice">{saved?l("Expressões guardadas na mochila. Você poderá revê-las a partir de 24 horas.","Phrases saved in your backpack. Review begins after 24 hours."):l("Não foi possível guardar a visita. Você pode voltar quando quiser.","Couldn't save the visit. You can return whenever you like.")}</p><button onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button></>:<>
 <div className="progress-label"><span>{index+1}/{items.length}</span><progress max={items.length} value={index}/></div>
 <RuneCompanion say={mode==="learn"?current.context[n]:mode==="speak"?l("Experimente dizer a expressão.","Try saying the expression."):l("O que esta expressão comunica nesta situação?","What does this expression communicate in this situation?")}/>
 <div className="extra-phrase" lang={adventure.target_locale}>{current.phrase}</div>
 <RoundAudioButton kind="play" active={audio==="playing"} label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir expressão","Listen to phrase")} onClick={()=>{cancelAuto();if(audio==="playing"){player.current.stop();setAudio("idle");}else player.current.play(current.phrase,adventure.target_locale,setAudio);}}/>{audio==="fallback"&&<p role="status">{l("Áudio indisponível. Continue pela leitura.","Audio unavailable. Continue by reading.")}</p>}
 {lateFriend&&<div className="notice"><span aria-hidden="true" style={{fontSize:"2rem"}}>🐇</span> <strong lang="en">Sorry I’m late!</strong> <span>{l("Desculpe pelo atraso!","")}</span>
 {mode==="learn"&&!responded?<button type="button" onClick={()=>{cancelAuto();player.current.stop();setResponded(true);player.current.play(current.phrase,adventure.target_locale,setAudio);}}>{l("Responder","Reply")} · {current.phrase}</button>:responded&&<p lang="en">🐇 Thanks!</p>}</div>}
 {mode==="learn"?<>{wrong&&<p role="status" className="notice">{l("Vamos olhar o significado mais uma vez e tentar de novo.","Let’s look at the meaning once more and try again.")}</p>}<strong>{current.meaning[n]}</strong>{current.note[n]&&<p className="hint">{current.note[n]}</p>}{source&&<a href={source} target="_blank" rel="noopener noreferrer" className="hint">{l("Fonte cultural","Cultural source")}</a>}<button onClick={()=>{setWrong(false);cancelAuto();player.current.stop();setAudio("idle");setMode("try");}}>{l("Experimentar","Try it")}</button></>:mode==="speak"?<><PronunciationPractice key={stage.id+":"+index} phrase={current.phrase} variant={adventure.target_locale as TargetLocale} itemId={extraItemId(stage,adventure.target_locale,index)} onBefore={()=>{cancelAuto();player.current.stop();setAudio("idle");}}/><button type="button" onClick={advance}>{l("Continuar","Continue")}</button></>:<>{(()=>{const set=stableChoices(extraChoiceSet(stage,index,adventure.target_locale),encounter.current+":"+index+":"+retryChoice);return <ExerciseChoices ordered options={set.map(choice=>({id:String(choice.id),content:choice.text[n]}))} selected="" disabled={saving} onSelect={id=>void attempt(!!set.find(x=>String(x.id)===id)?.correct)}/>;})()}{saveError&&<p role="alert">{l("Não conseguimos guardar a resposta. Toque na opção correta para tentar novamente.","Could not save your answer. Tap the correct option to retry.")}</p>}{saving&&<p role="status">{l("Guardando…","Saving…")}</p>}{wrong&&<p role="status" className="notice">{l("Quase! Pense na situação e tente novamente.","Nearly! Think about the situation and try again.")}</p>}<button className="text-button" disabled={saving} onClick={()=>{setWrong(false);setMode("learn");}}>{l("Ver explicação","See explanation")}</button></>}
 </>}</section>;
}
