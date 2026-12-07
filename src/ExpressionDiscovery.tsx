import {useAutoPlayback} from "./lib/use-auto-playback";
import {useEffect,useRef,useState} from "react";
import type {ExtraStage} from "./lib/expression-extras";
import {extraItems,markExtraVisited} from "./lib/expression-extras";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {playFeedback,playSfxOnce} from "./lib/sfx";
import type {AudioState} from "./lib/speech";
const distractors=[["Pedir o preço de um objeto.","Ask the price of an object."],["Perguntar onde fica a estação.","Ask where the station is."],["Dizer que está com fome.","Say that you're hungry."]] as const;
// Separate optional encounter. Completion is a local visit marker, not assessed proficiency.
export function ExpressionDiscovery({adventure,stage,onExit}:{adventure:Adventure;stage:ExtraStage;onExit:()=>void}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt,items=extraItems(stage,adventure.target_locale);
 const [index,setIndex]=useState(0),[mode,setMode]=useState<"learn"|"try"|"done">("learn"),[wrong,setWrong]=useState(false),[audio,setAudio]=useState<AudioState>("idle"),[saved,setSaved]=useState(true);
 const player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 const current=items[index];
 const cancelAuto=useAutoPlayback(current&&mode==="learn"?stage.id+":"+index:null,true,()=>{if(current)player.current.play(current.phrase,adventure.target_locale,s=>setAudio(s==="fallback"?"idle":s));},()=>{player.current.stop();setAudio("idle");});
 function advance(){player.current.stop();setAudio("idle");setWrong(false);if(index+1<items.length){setIndex(index+1);setMode("learn");}else{setSaved(markExtraVisited(adventure,stage.id));setMode("done");playSfxOnce("discovery",adventure.id+":"+stage.id);}}
 function attempt(correct:boolean){if(correct){playFeedback("correct",stage.id+":"+index+":"+Date.now());advance();}else{setWrong(true);playFeedback("incorrect",stage.id+":"+index+":"+Date.now());}}
 if(!current)return <button onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button>;
 return <section className="expression-discovery practice"><button className="corner-exit secondary" aria-label={l("Voltar ao mapa","Back to map")} onClick={onExit}><RuneIcon name="exit"/></button><span className="eyebrow">{l("Descoberta opcional","Optional discovery")}</span><h2 id="heading">{stage.title[n]}</h2>
 {mode==="done"?<><RuneCompanion face="excited" say={l("Você encontrou três expressões! Experimente usá-las quando surgir a ocasião.","You've found three expressions! Try using them when the occasion arises.")}/><p className="notice">{saved?l("Visita registrada neste aparelho.","Visit saved on this device."):l("Não foi possível guardar a visita. Você pode voltar quando quiser.","Couldn't save the visit. You can return whenever you like.")}</p><button onClick={onExit}>{l("Voltar ao mapa","Back to map")}</button></>:<>
 <div className="progress-label"><span>{index+1}/{items.length}</span><progress max={items.length} value={index}/></div>
 <RuneCompanion say={mode==="learn"?current.context[n]:l("O que esta expressão comunica nesta situação?","What does this expression communicate in this situation?")}/>
 <div className="extra-phrase" lang={adventure.target_locale}>{current.phrase}</div>
 <button type="button" className="secondary icon-action" onClick={()=>{cancelAuto();if(audio==="playing"){player.current.stop();setAudio("idle");}else player.current.play(current.phrase,adventure.target_locale,setAudio);}} aria-label={audio==="playing"?l("Parar áudio","Stop audio"):l("Ouvir expressão","Listen to phrase")}><RuneIcon name={audio==="playing"?"pause":"sound"}/>{audio==="playing"?l("Parar","Stop"):l("Ouvir","Listen")}</button>{audio==="fallback"&&<p role="status">{l("Áudio indisponível. Continue pela leitura.","Audio unavailable. Continue by reading.")}</p>}
 {mode==="learn"?<><strong>{current.meaning[n]}</strong>{current.note[n]&&<p className="hint">{current.note[n]}</p>}<button onClick={()=>{cancelAuto();player.current.stop();setAudio("idle");setMode("try");}}>{l("Experimentar","Try it")}</button></>:<><p>{current.context[n]}</p><div className="choices">{Array.from({length:3},(_,i)=>{const correct=i===(index+1)%3;return <button key={i} className="choice" onClick={()=>attempt(correct)}>{correct?current.meaning[n]:distractors[i][n]}</button>;})}</div>{wrong&&<p role="status" className="notice">{l("Quase! Pense na situação e tente novamente.","Nearly! Think about the situation and try again.")}</p>}<button className="text-button" onClick={()=>{setWrong(false);setMode("learn");}}>{l("Ver explicação","See explanation")}</button></>}
 </>}</section>;
}
