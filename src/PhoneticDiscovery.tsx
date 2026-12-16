import {useEffect,useRef,useState} from "react";
import {ExerciseChoices} from "./ExerciseControls";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/early-island";
import {BackIcon} from "./BackIcon";
import {PronunciationPractice} from "./PronunciationPractice";
import {RuneCompanion} from "./RuneCompanion";
import {villagePhoneticSlot,villagePhoneticContrasts,islandPhoneticSlot,phoneticContrasts,phoneticRoute,savePerception} from "./lib/phonetic-discovery";
import type {Perception} from "./lib/phonetic-discovery";
import {useActiveStudy} from "./lib/use-daily-journey";
import {syncDaily} from "./lib/journey-sync";
import {dueSounds,readPhoneticProfile} from "./lib/phonetic-discovery";
import {syncPhonetics} from "./lib/phonetic-sync";

export function SoundRecall({adventure,done}:{adventure:Adventure;done:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [rounds]=useState(()=>dueSounds(adventure.target_locale,readPhoneticProfile(adventure))
  .map(c=>({c,target:Math.random()<.5?0:1})));
 const [i,setI]=useState(0),[choice,setChoice]=useState<number|null>(null),[audio,setAudio]=useState<AudioState>("idle");
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false);
 useEffect(()=>()=>player.current.stop(),[]);
 const {c,target}=rounds[i];
 function choose(answer:number){
  if(locked.current||audio!=="played")return;
  locked.current=true;setChoice(answer);
  savePerception(adventure,c.id,answer===target?"correct":"incorrect");void syncPhonetics(adventure);
 }
 function next(){
  player.current.stop();
  if(i+1===rounds.length){done();return;}
  setAudio("idle");locked.current=false;setChoice(null);setI(i+1);
 }
 return <section className="practice"><h2>{l("Revisão de sons","Sound review")} · {i+1}/{rounds.length}</h2>
 <p>{l("Qual palavra você ouviu?","Which word did you hear?")}</p>
 <button disabled={audio==="playing"} onClick={()=>player.current.play(c.words[target],adventure.target_locale as TargetLocale,setAudio)}>{l("Ouvir","Listen")}</button>
 <ExerciseChoices ordered options={c.words.map((word,j)=>({id:String(j),content:word,lang:adventure.target_locale}))} selected={choice===null?"":String(choice)} disabled={choice!==null||audio!=="played"} onSelect={id=>choose(Number(id))}/>
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível. Tente mais tarde.","Audio unavailable. Try later.")}</p>}
 {choice!==null&&<p role="status">{choice===target?l("Isso! ","Correct! "):l("Você ouviu ","You heard ")}<b>{c.words[target]}</b>. {c.tip[locale==="en-GB"?1:0]}</p>}
 <button onClick={next}>{choice===null?l("Pular sem avaliar","Skip without assessment"):l("Continuar","Continue")}</button>
 <button className="text-button" onClick={done}>{l("Encerrar revisão","Finish review")}</button></section>;
}

// Real optional learner exercise; local observations are not official phonetic evidence.
export function PhoneticDiscovery({adventure,onExit,world="island"}:{adventure:Adventure;onExit:()=>void;world?:"island"|"village"}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const slot=world==="village"?villagePhoneticSlot:islandPhoneticSlot,contrasts=world==="village"?villagePhoneticContrasts(adventure.target_locale):phoneticContrasts(adventure.target_locale),variant=adventure.target_locale as TargetLocale;
 const [mode,setMode]=useState<"intro"|"probe"|"practice"|"done">("intro"),[index,setIndex]=useState(0),[audio,setAudio]=useState<AudioState>("idle"),[results,setResults]=useState<Perception[]>([]),[guided,setGuided]=useState(true);
 const [targets]=useState(()=>contrasts.map(()=>Math.random()<.5?0:1));
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false);
 useActiveStudy(adventure,mode==="probe"||mode==="practice");
 useEffect(()=>()=>{player.current.stop();void syncDaily(adventure).catch(()=>{});},[adventure.id,adventure.target_locale]);
 const c=contrasts[index];
 function advanceProbe(result:Perception){if(!c||locked.current||mode!=="probe"||(result!=="unavailable"&&audio!=="played"))return;locked.current=true;player.current.stop();setAudio("idle");savePerception(adventure,c.id,result);void syncPhonetics(adventure);const next=[...results,result];setResults(next);
 if(index+1===contrasts.length){setGuided(phoneticRoute(next,contrasts.length)==="guided");setIndex(0);setMode("practice");}else setIndex(i=>i+1);}
 useEffect(()=>{locked.current=false;},[index,mode]);
 function advancePractice(){player.current.stop();setAudio("idle");if(index+1===contrasts.length)setMode("done");else setIndex(i=>i+1);}
 if(!contrasts.length)return <button onClick={onExit}>{l("Voltar","Back")}</button>;
 return <section className="expression-discovery practice"><button className="corner-exit back-chevron" aria-label={l("Voltar ao mapa","Back to map")} onClick={onExit}><BackIcon/></button><span className="eyebrow">{l("Descoberta de sons","Sound discovery")}</span><h2 id="heading">{slot.title[n]}</h2>
 {mode==="intro"?<><RuneCompanion say={world==="village"?l("A janela guarda ecos. Vamos ouvir as diferenças?","The window holds echoes. Shall we hear the differences?"):l("Esta concha guarda sons! Vamos ouvir as diferenças?","This shell holds sounds! Shall we hear the differences?")}/><button onClick={()=>setMode("probe")}>{l("Testar o ouvido","Test your ear")}</button><button className="secondary" onClick={()=>{setGuided(true);setMode("practice");}}>{l("Aprender os sons","Learn the sounds")}</button></>:mode==="probe"&&c?<><p>{index+1}/{contrasts.length}</p><p>{l("Qual palavra você ouviu?","Which word did you hear?")}</p><button disabled={audio==="playing"} onClick={()=>player.current.play(c.words[targets[index]],variant,setAudio)}>{l("Ouvir","Listen")}</button>{audio==="fallback"&&<p role="status">{l("Áudio indisponível. Sem avaliação deste som.","Audio unavailable. This sound is unassessed.")}</p>}<div className="choices">{c.words.map((word,i)=><button className="choice" key={word} disabled={audio!=="played"} lang={variant} onClick={()=>advanceProbe(i===targets[index]?"correct":"incorrect")}>{word}</button>)}</div><button className="text-button" onClick={()=>advanceProbe("unavailable")}>{l("Pular sem avaliar","Skip without assessment")}</button></>:mode==="practice"&&c?<><p>{index+1}/{contrasts.length}</p><p lang={variant}><strong>{c.words.join(" / ")}</strong></p><p>{c.meaning[n]}</p>{guided?<p>{c.tip[n]}</p>:<button className="text-button" onClick={()=>setGuided(true)}>{l("Ver explicação","Show explanation")}</button>}<div className="choices">{c.words.map(word=><button type="button" className="secondary" key={word} lang={variant} disabled={audio==="playing"} onClick={()=>player.current.play(word,variant,setAudio)}>{word} ♫</button>)}</div>{audio==="fallback"&&<p role="status">{l("Áudio de referência indisponível.","Reference audio unavailable.")}</p>}<PronunciationPractice key={c.id} phrase={c.phrase} variant={variant} itemId={slot.id+":"+c.id} onBefore={()=>{player.current.stop();setAudio("idle");}}/><button onClick={advancePractice}>{l("Continuar","Continue")}</button></>:<><RuneCompanion say={l("Os sons estão à sua espera. Você pode voltar e praticar quando quiser!","The sounds are waiting for you. Come back and practise whenever you like!")}/><p className="hint">{l("Este treino não certifica pronúncia nem altera a aprovação do Guardião.","This practice does not certify pronunciation or change Guardian approval.")}</p><button onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button></>}</section>;
}
