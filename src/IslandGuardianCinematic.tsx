import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import type {TargetLocale} from "./lib/study/core";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {playSfxOnce} from "./lib/sfx";
import {reducedMotion} from "./lib/performance";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
import {guardianScene} from "./lib/guardian-scenes";
import "./guardian-cinematic.css";

type Stage="arrival"|"smoke"|"rabbit"|"atlas"|"unlocked";
const STEPS:Stage[]=["arrival","smoke","rabbit","atlas"];
// Deterministic particle layouts (no randomness: identical on every replay and in tests).
const PUFFS=[[-34,-10,0],[30,-26,.08],[-8,-46,.16],[46,6,.22],[-46,-34,.3],[14,-62,.36]];
const SPARKS=[[-70,-52,.35],[64,-60,.45],[-84,-8,.55],[78,-14,.4],[-40,-86,.6],[34,-90,.5],[0,-100,.3],[92,-48,.62]];
const CONFETTI=[8,18,27,36,46,55,64,73,82,91,13,68];

// Shared presentation. The learner route must independently verify a rescue before mounting this component.
import {useLearnerName} from "./LearnerVoice";
import {addressLearner} from "./lib/learner-voice";
export function IslandGuardianCinematic({variant,kind,onDone,verifiedRescue=false,officialArrival=false,onVisit,world="island"}:{world?:string;variant:TargetLocale;kind:"arrival"|"rescue";onDone:()=>void;verifiedRescue?:boolean;officialArrival?:boolean;onVisit?:()=>void}){
 const learner=useLearnerName();
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,es=variant.startsWith("es"),sc=guardianScene(world),L=sc.lines[es?"es":"en"],name=sc.resident.name[es?"es":"en"],gd=sc.guardian;
 const [stage,setStage]=useState<Stage>(kind==="arrival"?"arrival":"smoke");
 const [reduced]=useState(reducedMotion),player=useRef(createCourseAudioPlayer()),key=useRef(crypto.randomUUID());
 const [playing,setPlaying]=useState(false);
 const greeting=L.greeting;
 const greetingGloss=l("Guardo este lugar e tenho alguém preso.","I guard this place and I'm holding someone prisoner.");
 const thanks=L.thanks;
 const thanksGloss=l("Obrigado! Um amigo ainda está em outro mundo. Vou voltar para Lexovila!","Thank you! A friend is still in another world. I'm going back to Lexoville!");
 const village=es?sc.next.es:locale==="en-GB"?sc.next.en:sc.next.pt;
 function say(phrase:string){player.current.play(phrase,variant,s=>setPlaying(s==="playing"));}
 useEffect(()=>()=>player.current.stop(),[]);
 useEffect(()=>{if(stage==="smoke"){playSfxOnce("bossVictory",(verifiedRescue?"rescue:":"studio:")+key.current);const t=setTimeout(()=>{player.current.stop();setPlaying(false);setStage("rabbit");},reduced?0:2100);return()=>clearTimeout(t);}if(stage==="atlas"){const t=setTimeout(()=>{playSfxOnce("unlock",(verifiedRescue?"rescue:":"studio:")+key.current);setStage("unlocked");},reduced?0:1100);return()=>clearTimeout(t);}},[stage,reduced]);
 const finish=()=>{player.current.stop();onDone();};
 const go=(next:Stage)=>{player.current.stop();setPlaying(false);setStage(next);};
 const step=Math.max(0,STEPS.indexOf(stage==="unlocked"?"atlas":stage));
 const listen=(phrase:string)=><button type="button" className="gc-listen" disabled={playing} onClick={()=>say(phrase)} aria-label={l("Ouvir","Listen")}><RuneIcon name="sound"/></button>;
 return <section className="guardian-cinematic gc" data-stage={stage} data-reduced={reduced} style={{["--sx" as string]:sc.spot[0]+"%",["--sy" as string]:sc.spot[1]+"%"}} aria-label={verifiedRescue?l("Resgate do Guardião","Guardian rescue"):officialArrival?l("Chegada ao Guardião","Guardian arrival"):l("Simulação da narrativa do Guardião","Guardian narrative simulation")}>
 {!verifiedRescue&&!officialArrival&&<span className="gc-sim">{l("Simulação · sem desbloqueio real","Simulation · no actual unlock")}</span>}
 <div className="gc-scene" aria-hidden={stage==="atlas"||stage==="unlocked"?undefined:true}>
 {stage==="arrival"&&<><div className="gc-bg gc-bg-guardian" style={{backgroundImage:`url('${sc.background}')`}}/><div className="gc-vignette"/>{gd&&<img className="gc-guardian" src={gd.image} alt={gd.name[es?"es":"en"]} width="200" height="260"/>}{SPARKS.slice(0,6).map(([x,y,d],i)=><i key={i} className="gc-rune" style={{["--x" as string]:x+"px",["--y" as string]:y+"px",["--d" as string]:d+"s"}}/>)}</>}
 {stage==="smoke"&&<div className="gc-rescue"><img className="gc-map" src={sc.map} alt=""/>
  <div className="gc-spot">{gd&&<img className="gc-guardian-spot" src={gd.image} alt=""/>}<span className="gc-ring"/><span className="gc-ring gc-ring2"/>{PUFFS.map(([x,y,d],i)=><i key={i} className="gc-puff" style={{["--x" as string]:x+"px",["--y" as string]:y+"px",["--d" as string]:d+"s"}}/>)}{SPARKS.map(([x,y,d],i)=><b key={i} className="gc-spark" style={{["--x" as string]:x+"px",["--y" as string]:y+"px",["--d" as string]:d+"s"}}/>)}<span className="gc-no" lang={variant}>{L.no}</span></div>
  <span className="gc-orb"/><span className="gc-flash"/></div>}
 {stage==="rabbit"&&<div className="gc-hero"><span className="gc-rays"/>{CONFETTI.map((x,i)=><b key={i} className="gc-confetti" style={{left:x+"%",["--d" as string]:(i%6)*.18+"s",["--s" as string]:i%3}}/>)}<img className="gc-resident" src={sc.resident.image} alt={name} width="168" height="285"/><span className="gc-shadow"/><span className="gc-flash gc-flash-in"/></div>}
 {(stage==="atlas"||stage==="unlocked")&&<div className="gc-atlas"><img src="/worlds/atlas/map.webp" alt={l("Atlas de Lexoland","Lexoland atlas")}/><span className="gc-wave"/><span className="gc-wave gc-wave2"/>{SPARKS.slice(0,5).map(([x,y,d],i)=><b key={i} className="gc-spark gc-spark-atlas" style={{["--x" as string]:x*1.4+"px",["--y" as string]:y*.7+"px",["--d" as string]:d+"s"}}/>)}</div>}
 </div>
 <div className="gc-body">
 {stage==="arrival"&&<>{!gd?.portrait&&<RuneCompanion face="surprised" say={addressLearner(l("Sinto algo estranho por aqui…","Something feels strange here…"),learner)}/>}<div className="gc-bubble gc-bubble-guardian">{gd?.portrait&&<img className="gc-speaker" src={gd.portrait} alt={gd.name[es?"es":"en"]} width="64" height="64"/>}<p lang={variant}>{greeting}</p>{listen(greeting)}</div><small className="gc-gloss">{greetingGloss}</small><button onClick={finish}>{l("Iniciar desafio","Start challenge")}</button></>}
 {stage==="smoke"&&<><p className="gc-title">{addressLearner(l("O Guardião foi vencido!","The Guardian is beaten!"),learner)}</p><button onClick={()=>go("rabbit")}>{l("Continuar","Continue")}</button></>}
 {stage==="rabbit"&&<><p className="gc-title"><RuneIcon name="check"/> {name} {l("foi resgatado!","has been rescued!")}</p><div className="gc-bubble"><p lang={variant}>{thanks}</p>{listen(thanks)}</div><small className="gc-gloss">{thanksGloss}</small><button onClick={()=>go("atlas")}>{l("Continuar aventura","Continue adventure")}</button></>}
 {(stage==="atlas"||stage==="unlocked")&&<><RuneCompanion say={addressLearner(l("Temos um novo lugar para visitar!","We've got a new place to visit!"),learner)}/><button type="button" className="secondary gc-village" disabled={stage!=="unlocked"} onClick={()=>{player.current.stop();if(verifiedRescue&&onVisit)onVisit();else onDone();}}><span className="gc-lock"><RuneIcon name={stage==="unlocked"?"check":"lock"}/></span> {village}{stage==="unlocked"&&<em>{l("Novo!","New!")}</em>}</button>{!verifiedRescue&&<small className="gc-gloss">{l("Vila das Conexões: animação ilustrativa; abertura real depende do servidor.","Village of Connections: illustrative animation; actual access requires server approval.")}</small>}<button onClick={finish}>{verifiedRescue?l("Continuar aventura","Continue adventure"):l("Voltar ao Studio","Back to Studio")}</button></>}
 </div>
 <footer className="gc-foot"><span className="gc-dots" aria-hidden="true">{STEPS.map((s,i)=><i key={s} data-on={i<=step}/>)}</span><button type="button" className="text-button" onClick={finish}>{l("Pular animação","Skip animation")}</button></footer></section>;
}
