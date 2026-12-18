import {useEffect,useRef,useState} from "react";
import {ExerciseChoices} from "./ExerciseControls";
import {RoundAudioButton} from "./RoundAudioButton";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import type {Adventure} from "./lib/onboarding";
import type {TargetLocale} from "./lib/early-island";
import {PronunciationPractice} from "./PronunciationPractice";
import {OptionalDiscoveryFrame,DiscoveryFinish} from "./OptionalDiscoveryFrame";
import {villagePhoneticSlot,villagePhoneticContrasts,islandPhoneticSlot,phoneticContrasts,savePerception} from "./lib/phonetic-discovery";
import type {Perception} from "./lib/phonetic-discovery";
import {useActiveStudy} from "./lib/use-daily-journey";
import {syncDaily} from "./lib/journey-sync";
import {syncPhonetics} from "./lib/phonetic-sync";
import {markDiscoveryCompleted} from "./lib/discovery-completion";
import {playFeedback} from "./lib/sfx";
import {Tip} from "./Tip";
import {useSilent} from "./SilentMode";

// Same layout as the vocabulary discoveries, with perception and production exercises.
export function PhoneticDiscovery({adventure,onExit,world="island"}:{adventure:Adventure;onExit:()=>void;world?:"island"|"village"}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const slot=world==="village"?villagePhoneticSlot:islandPhoneticSlot,contrasts=world==="village"?villagePhoneticContrasts(adventure.target_locale):phoneticContrasts(adventure.target_locale),variant=adventure.target_locale as TargetLocale;
 const scene=world==="village"?{light:"/worlds/02-village/backgrounds/description.webp"}:{light:"/worlds/01-island/backgrounds/pier-light.webp",dark:"/worlds/01-island/backgrounds/pier-dark.webp"};
 const [mode,setMode]=useState<"intro"|"probe"|"compare"|"speak"|"done">("intro"),[index,setIndex]=useState(0),[wordIndex,setWordIndex]=useState(0),[audio,setAudio]=useState<AudioState>("idle"),[playingWord,setPlayingWord]=useState<number|null>(null),[result,setResult]=useState<Perception|null>(null),[testFirst,setTestFirst]=useState(true);
 const [targets]=useState(()=>contrasts.map(()=>Math.random()<.5?0:1));
 const player=useRef(createCourseAudioPlayer()),locked=useRef(false),attempt=useRef(crypto.randomUUID()),silent=useSilent(adventure);
 useActiveStudy(adventure,mode!=="intro"&&mode!=="done");
 useEffect(()=>()=>{player.current.stop();void syncDaily(adventure).catch(()=>{});},[adventure.id,adventure.target_locale]);
 const c=contrasts[index],target=targets[index],meanings=c?.meaning[n].split(" / ")??[];
 function stop(){player.current.stop();setAudio("idle");setPlayingWord(null);}
 function play(word:number){if(!c)return;if(audio==="playing"&&playingWord===word){stop();return;}stop();setPlayingWord(word);player.current.play(c.words[word],variant,setAudio);}
 function answer(value:Perception){if(!c||locked.current||mode!=="probe"||(value!=="unavailable"&&audio!=="played"))return;locked.current=true;stop();setResult(value);savePerception(adventure,c.id,value);void syncPhonetics(adventure);if(value!=="unavailable")playFeedback(value==="correct"?"correct":"incorrect",attempt.current+":"+c.id);setMode("compare");}
 function advance(){stop();setWordIndex(0);setResult(null);locked.current=false;if(index+1===contrasts.length){markDiscoveryCompleted(adventure,slot.id);setMode("done");void syncDaily(adventure).catch(()=>{});}else{setIndex(i=>i+1);setMode(testFirst?"probe":"compare");}}
 function practice(){stop();if(silent){advance();return;}setWordIndex(0);setMode("speak");}
 if(!c)return <OptionalDiscoveryFrame title={slot.title[n]} kind="sound" onExit={onExit}><button onClick={onExit}>{l("Voltar","Back")}</button></OptionalDiscoveryFrame>;
 const prompt=mode==="intro"?world==="village"?l("A janela guarda ecos. Vamos ouvir as diferenças?","The window holds echoes. Shall we hear the differences?"):l("Esta concha guarda sons! Vamos ouvir as diferenças?","This shell holds sounds! Shall we hear the differences?"):mode==="probe"?l("Qual palavra você ouviu?","Which word did you hear?"):mode==="compare"?result==="correct"?l("Isso! Escute as duas palavras e compare os sons.","That's right! Listen to both words and compare the sounds."):result==="incorrect"?l("Quase! Ouça a diferença entre as duas palavras.","Nearly! Listen to the difference between the two words."):l("Escute as duas palavras e compare os sons.","Listen to both words and compare the sounds."):mode==="speak"?l("Agora experimente dizer esta palavra.","Now try saying this word."):l("Muito bem! Pequenas diferenças de som mudam o que dizemos. Volte quando quiser praticar!","Well done! Small differences in sound change what we say. Come back whenever you fancy practising!");
 return <OptionalDiscoveryFrame title={slot.title[n]} kind="sound" scene={scene} index={mode==="intro"?undefined:index} total={mode==="intro"?undefined:contrasts.length} prompt={prompt} done={mode==="done"} onExit={onExit}>
 {mode==="intro"?<><button onClick={()=>{setTestFirst(true);setMode("probe");}}>{l("Testar o ouvido","Test your ear")}</button><button className="secondary" onClick={()=>{setTestFirst(false);setMode("compare");}}>{l("Aprender os sons","Learn the sounds")}</button></>:mode==="probe"?<>
 <RoundAudioButton kind="play" active={audio==="playing"} label={l("Ouvir palavra","Listen to word")} onClick={()=>play(target)}/>
 <ExerciseChoices ordered options={c.words.map((word,i)=>({id:String(i),content:word,lang:variant}))} selected="" disabled={audio!=="played"} onSelect={choice=>answer(Number(choice)===target?"correct":"incorrect")}/>
 {audio==="fallback"&&<p role="status">{l("Áudio indisponível. Você pode comparar as palavras.","Audio unavailable. You can compare the words.")}</p>}
 <button className="text-button" onClick={()=>answer("unavailable")}>{l("Pular","Skip")}</button></>:mode==="compare"?<>
 {result&&result!=="unavailable"&&<p role="status">{l("Você ouviu:","You heard:")} <strong lang={variant}>{c.words[target]}</strong></p>}
 <div className="sound-pair">{c.words.map((word,i)=><div key={word}><strong lang={variant}>{word}</strong><small>{meanings[i]}</small><RoundAudioButton kind="play" active={audio==="playing"&&playingWord===i} label={l("Ouvir ","Listen to ")+word} onClick={()=>play(i)}/></div>)}</div>
 <Tip>{c.tip[n]}</Tip>{audio==="fallback"&&<p role="status">{l("Áudio indisponível.","Audio unavailable.")}</p>}
 <button onClick={practice}>{silent?l("Continuar","Continue"):l("Experimentar","Try it")}</button></>:mode==="speak"?<>
 <div className="extra-phrase" lang={variant}>{wordIndex===2?c.phrase:c.words[wordIndex]}</div>{wordIndex<2&&<small className="hint">{meanings[wordIndex]}</small>}
 <PronunciationPractice key={c.id+":"+wordIndex} phrase={wordIndex===2?c.phrase:c.words[wordIndex]} variant={variant} itemId={slot.id+":"+c.id+":"+wordIndex} onBefore={stop}/>
 <button onClick={()=>{stop();if(wordIndex===0)setWordIndex(1);else advance();}}>{l("Continuar","Continue")}</button>{wordIndex===1&&<button className="text-button" onClick={()=>{stop();setWordIndex(2);}}>{l("Praticar em uma frase","Practise in a sentence")}</button>}</>:<DiscoveryFinish id={slot.id} scopeKey={adventure.id} onFinish={onExit}/>}
 </OptionalDiscoveryFrame>;
}
