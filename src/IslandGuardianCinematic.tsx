import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import type {TargetLocale} from "./lib/study/core";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {playSfxOnce} from "./lib/sfx";
import {reducedMotion} from "./lib/performance";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import "./guardian-cinematic.css";

// Shared presentation. The learner route must independently verify a rescue before mounting this component.
export function IslandGuardianCinematic({variant,kind,onDone,verifiedRescue=false,officialArrival=false,onVisit}:{variant:TargetLocale;kind:"arrival"|"rescue";onDone:()=>void;verifiedRescue?:boolean;officialArrival?:boolean;onVisit?:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,es=variant.startsWith("es"),name=es?"Saltín":"Oliver";
 const [stage,setStage]=useState<"arrival"|"smoke"|"rabbit"|"atlas"|"unlocked">(kind==="arrival"?"arrival":"smoke");
 const [reduced]=useState(reducedMotion),player=useRef(createCourseAudioPlayer()),key=useRef(crypto.randomUUID());
 const [playing,setPlaying]=useState(false);
 const greeting=es?"Custodio este lugar. Tengo a alguien prisionero.":"I guard this place. I have a prisoner.";
 const thanks=es?"¡Gracias! Un amigo sigue en otro mundo. ¡Me vuelvo a Lexovilla!":"Thank you! A friend is still in another world. I'm going back to Lexoville!";
 function say(phrase:string){player.current.play(phrase,variant,s=>setPlaying(s==="playing"));}
 useEffect(()=>()=>player.current.stop(),[]);
 useEffect(()=>{if(stage==="smoke"){playSfxOnce("bossVictory",(verifiedRescue?"rescue:":"studio:")+key.current);const t=setTimeout(()=>{player.current.stop();setPlaying(false);setStage("rabbit");},reduced?0:1850);return()=>clearTimeout(t);}if(stage==="atlas"){const t=setTimeout(()=>{playSfxOnce("unlock",(verifiedRescue?"rescue:":"studio:")+key.current);setStage("unlocked");},reduced?0:700);return()=>clearTimeout(t);}},[stage,reduced]);
 const finish=()=>{player.current.stop();onDone();};
 return <section className="guardian-cinematic" data-stage={stage} data-reduced={reduced} aria-label={verifiedRescue?l("Resgate do Guardião","Guardian rescue"):officialArrival?l("Chegada ao Guardião","Guardian arrival"):l("Simulação da narrativa do Guardião","Guardian narrative simulation")}>
 {!verifiedRescue&&!officialArrival&&<small>{l("Simulação · sem desbloqueio real","Simulation · no actual unlock")}</small>}
 {stage==="arrival"?<><div className="guardian-entrance-art" aria-hidden="true"/><RuneCompanion face="surprised" say={l("Sinto algo estranho por aqui…","Something feels strange here…")}/><p lang={variant}>{greeting}</p><small>{l("Guardião: guardo este lugar e tenho alguém preso.","Guardian: I guard this place and have someone imprisoned.")}</small><button className="secondary" disabled={playing} onClick={()=>say(greeting)}><RuneIcon name="sound"/> {l("Ouvir guardião","Listen to guardian")}</button><button onClick={finish}>{l("Iniciar desafio","Start challenge")}</button></>:stage==="smoke"?<><div className="guardian-rescue-map"><img src="/worlds/01-island/map/map.webp" alt=""/><span className="guardian-smoke"/><span className="guardian-light"/><span className="guardian-white"/></div><p lang={variant}>{es?"¡No!":"No!"}</p><button className="secondary" onClick={()=>say(es?"¡No!":"No!")}>{l("Ouvir","Listen")}</button><button onClick={()=>{player.current.stop();setPlaying(false);setStage("rabbit");}}>{l("Continuar","Continue")}</button></>:stage==="rabbit"?<><img className="guardian-resident" src="/lexovila/npc/faces/rabbit.webp" alt={name}/><h3>{name} {l("foi resgatado!","has been rescued!")}</h3><p lang={variant}>{thanks}</p><small>{l("Obrigado! Um amigo ainda está em outro mundo. Vou voltar para Lexovila!","Thank you! A friend is still in another world. I'm going back to Lexoville!")}</small><button className="secondary" disabled={playing} onClick={()=>say(thanks)}>{l("Ouvir","Listen")}</button><button onClick={()=>{player.current.stop();setPlaying(false);setStage("atlas");}}>{l("Continuar aventura","Continue adventure")}</button></>:<><div className="guardian-atlas-art"><img src="/lexoland-map.webp" alt={l("Atlas de Lexoland","Lexoland atlas")}/></div><RuneCompanion say={l("Temos um novo lugar para visitar!","We've got a new place to visit!")}/><button type="button" className="secondary" disabled={stage!=="unlocked"} onClick={()=>{player.current.stop();if(verifiedRescue&&onVisit)onVisit();else onDone();}}><RuneIcon name={stage==="unlocked"?"check":"lock"}/> {es?"Lexovilla":locale==="en-GB"?"Lexoville":"Lexovila"}</button>{!verifiedRescue&&<small>{l("Vila das Conexões: animação ilustrativa; abertura real depende do servidor.","Village of Connections: illustrative animation; actual access requires server approval.")}</small>}<button onClick={finish}>{verifiedRescue?l("Continuar aventura","Continue adventure"):l("Voltar ao Studio","Back to Studio")}</button></>}
 <button type="button" className="text-button" onClick={finish}>{l("Pular animação","Skip animation")}</button></section>;
}
