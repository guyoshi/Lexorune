import {VillageReferenceLesson} from "./VillageReferenceLesson";
import {villageStudyPhases} from "./lib/village-study";
import {ExpandedExercise} from "./ExpandedExercise";
import {expandedTasks} from "./lib/expanded-exercises";
import type {RoomKind} from "./lib/collections/model";
import {RoomExperience} from "./RoomExperience";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {Tip} from "./Tip";
import {useEffect,useRef,useState} from "react";
import {VillageDiscovery} from "./VillageDiscovery";
import {IslandCheckpointPreview} from "./IslandCheckpointPreview";
import {ExerciseAnswer} from "./ExerciseControls";
import {villageRoute,villageExamples,villageEligible,villageSpaces,villageRoutePath,villageSidePath,villageGuardianPoint} from "./lib/village-preview";
import type {VillageLocale} from "./lib/village-preview";
import {playSfx} from "./lib/sfx";
import {useUi} from "./lib/i18n";
import {MapNodeIcon} from "./MapNodeIcon";
import {MapSecretGlimmer} from "./MapSecretGlimmer";
import {VillageLandscape} from "./VillageLandscape";
import "./village-preview.css";

export {VillageLandscape};

export function VillagePreview({initialVariant="en-GB",embedded=false}:{initialVariant?:VillageLocale;embedded?:boolean}={}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [target,setTarget]=useState<VillageLocale>(initialVariant),[done,setDone]=useState<string[]>([]),[revealed,setRevealed]=useState<string[]>([]),[selected,setSelected]=useState(""),[pack,setPack]=useState(true),[cursor,setCursor]=useState(0),[show,setShow]=useState(false),[answer,setAnswer]=useState(""),[feedback,setFeedback]=useState(""),[focusSecret,setFocusSecret]=useState(""),[visit,setVisit]=useState(0),[room,setRoom]=useState<RoomKind|null>(null),[expanded,setExpanded]=useState(false),[expandedIndex,setExpandedIndex]=useState(0);
 const mapRef=useRef<HTMLDivElement>(null);const player=useRef(createCourseAudioPlayer());useEffect(()=>()=>player.current.stop(),[]);useEffect(()=>{player.current.stop();},[target,selected,cursor]);
 const route=villageRoute(target),phase=route.find(p=>p.id===selected),examples=phase?villageExamples(phase,target):[],example=examples[cursor],next=route.find(p=>!done.includes(p.id));
 const authoredPhase=phase&&target!=="es-MX"?villageStudyPhases(target).find(p=>p.id===phase.id):undefined;
 const candidates=phase?expandedTasks(phase.id,target):[],candidate=candidates[expandedIndex];
 const extra=villageSpaces.find(p=>p.id===selected);
 function reset(){setExpanded(false);setExpandedIndex(0);setRoom(null);setDone([]);setRevealed([]);setSelected("");setCursor(0);setShow(false);setAnswer("");setFeedback("");setFocusSecret("");setVisit(0);}
 function returnMap(parent?:string){setExpanded(false);setExpandedIndex(0);setSelected("");setVisit(v=>v+1);const after=parent?[...done,parent]:done;const options=villageSpaces.filter(p=>villageEligible(p.parent,after,pack)&&!revealed.includes(p.id));const preferred=options.find(p=>p.parent===parent&&p.kind==="library")??options.find(p=>p.parent===parent);setFocusSecret(preferred?.id??options[visit%Math.max(1,options.length)]?.id??"");}
 function open(id:string){setExpanded(false);setExpandedIndex(0);setSelected(id);setCursor(0);setShow(false);setAnswer("");setFeedback("");}
 function discover(id:string){if(!revealed.includes(id)){setRevealed(a=>[...a,id]);playSfx("discovery");}else{const kind=villageSpaces.find(p=>p.id===id)?.kind;if(kind==="library"||kind==="cinema")setRoom(kind);else open(id);}}
 function speak(text:string){player.current.play(text,target,state=>{if(state==="fallback")setFeedback(l("Áudio gravado indisponível; tente a leitura.","Recorded audio unavailable; try reading."));});}
 function normal(s:string){return s.trim().toLocaleLowerCase().replace(/[.!?¡¿]/g,"").replace(/[’]/g,"'").replace(/\s+/g," ");}
 const eligible=villageSpaces.filter(p=>villageEligible(p.parent,done,pack));
 const visiblePhases=route.filter(p=>done.includes(p.id)||p.id===next?.id);
 const guardianReady=pack&&target!=="es-MX"&&route.every(p=>done.includes(p.id));
 useEffect(()=>{if(selected||!mapRef.current||!next)return;const el=mapRef.current;const width=el.scrollWidth;el.scrollLeft=Math.max(0,width*next.xy[0]/100-el.clientWidth/2);},[selected,next?.id,target]);
 return <section className={"village-preview"+(embedded?" studio-world-embedded":"")}>{!embedded&&<h3>{l("Mundo 2 · Vila das Conexões","World 2 · Village of Connections")}</h3>}<p className="hint">{l("Prévia editorial do Studio. Nenhum resultado é salvo ou libera a jornada real.","Studio editorial preview. Results are not saved and cannot unlock the real journey.")}</p>
 <div className="village-lab-controls">{!embedded&&<label>{l("Variante","Variety")} <select value={target} onChange={e=>{setTarget(e.target.value as VillageLocale);reset();}}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label>}<label><input type="checkbox" checked={pack} onChange={e=>{setPack(e.target.checked);setSelected("");}}/> {l("Simular pack válido","Simulate valid pack")}</label><button type="button" className="secondary" onClick={reset}>{l("Reiniciar prévia","Reset preview")}</button></div>
 {selected?<div className="village-room"><button type="button" className="secondary" onClick={()=>returnMap()}>{l("Voltar ao mapa","Back to map")}</button>
 {selected==="village.boss"&&guardianReady?<IslandCheckpointPreview variant={target} world="village"/>:extra&&(extra.kind==="expression"||extra.kind==="postcard")?<VillageDiscovery key={extra.id+":"+target} id={extra.id} variant={target} onDone={()=>returnMap()} onExit={()=>returnMap()}/>:authoredPhase?<><VillageReferenceLesson key={authoredPhase.id+":"+target} phase={authoredPhase} variant={target} onDone={()=>{setDone(a=>a.includes(authoredPhase.id)?a:[...a,authoredPhase.id]);returnMap(authoredPhase.id);}}/><details className="optional-box"><summary>{l("Ferramentas de teste do mapa","Map test tools")}</summary><button type="button" className="secondary" onClick={()=>{setDone(a=>a.includes(authoredPhase.id)?a:[...a,authoredPhase.id]);returnMap(authoredPhase.id);}}>{l("Simular aprovação da fase (Studio)","Simulate stage approval (Studio)")}</button></details></>:expanded&&candidate?<><Tip kind="info">{l("Prévia de exercício: repertório da fase simulado, sem aprovação real.","Exercise preview: simulated stage repertoire, no actual approval.")}</Tip><ExpandedExercise key={candidate.id+":"+target} task={candidate} variant={target} onDone={()=>{if(expandedIndex+1<candidates.length)setExpandedIndex(i=>i+1);else{setExpanded(false);setExpandedIndex(0);}}}/></>:phase&&example?<><h3>{l(...phase.name)}</h3><p>{l(...example.context)}</p>{!show&&<><p>{l("Modelo","Model")}: {example.target}</p><button className="secondary" type="button" onClick={()=>speak(example.target)}>{l("Ouvir","Listen")}</button>{locale==="pt-BR"&&<p>{example.pt}</p>}</>}
 {!show?<button type="button" onClick={()=>setShow(true)}>{l("Praticar","Practise")}</button>:<><label>{l("Escreva a expressão após estudar.","Write the expression after studying.")}<ExerciseAnswer label={l("Escreva a expressão","Write the phrase")} lang={target} value={answer} onChange={setAnswer}/></label><button type="button" onClick={()=>setFeedback(normal(answer)===normal(example.target)?l("Coincide com o modelo.","Matches the model."):l("Compare com o modelo e tente novamente.","Compare with the model and try again."))}>{l("Conferir","Check")}</button></>}
 {feedback&&<p role="status">{feedback}</p>}{show&&<Tip>{example.target}</Tip>}{cursor+1<examples.length?<button className="secondary" type="button" onClick={()=>{setCursor(n=>n+1);setShow(false);setAnswer("");setFeedback("");}}>{l("Próximo exemplo","Next example")}</button>:<>{candidates.length>0&&<button type="button" onClick={()=>{player.current.stop();setExpanded(true);setExpandedIndex(0);}}>{l("Experimentar novos exercícios","Try new exercises")}</button>}<button type="button" className="secondary" onClick={()=>{setDone(a=>a.includes(phase.id)?a:[...a,phase.id]);returnMap(phase.id);}}>{l("Simular aprovação da fase (Studio)","Simulate stage approval (Studio)")}</button></>}</>:null}</div>:
 <><div className="village-map-scroll" ref={mapRef}><div className="village-map"><VillageLandscape/><svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{pack&&visiblePhases.length>1&&<><path className="village-route-border" d={villageRoutePath(visiblePhases)}/><path className="village-route-line" d={villageRoutePath(visiblePhases)}/></>}{revealed.map(id=>{const s=eligible.find(x=>x.id===id);return s?<path className="village-side-path" key={id} d={villageSidePath(id)}/>:null;})}</svg>
 {visiblePhases.map((p)=><button type="button" key={p.id} disabled={!pack} className={"village-node "+(done.includes(p.id)?"done":"")} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-label={l(...p.name)} title={l(...p.name)} onClick={()=>open(p.id)}><MapNodeIcon kind="phase" number={route.indexOf(p)+1} state={done.includes(p.id)?"completed":p.id===next?.id?"selected":"available"}/></button>)}
 {eligible.filter(p=>revealed.includes(p.id)||p.id===focusSecret).map(p=><button type="button" className={"village-node village-secret "+(revealed.includes(p.id)?"revealed":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-label={revealed.includes(p.id)?p.kind==="library"?l("Biblioteca","Library"):p.kind==="cinema"?l("Cinema","Cinema"):l("Descoberta","Discovery"):l("Detalhe do cenário","Scenery detail")} onClick={()=>discover(p.id)}>{revealed.includes(p.id)?<MapNodeIcon kind={p.kind==="library"?"library":p.kind==="cinema"?"cinema":p.kind==="postcard"?"postcard":p.kind==="phonetics"?"phonetic":"secret"}/>:<MapSecretGlimmer/>}</button>)}
 {guardianReady&&<button type="button" className="village-node guardian-node" style={{left:villageGuardianPoint.xy[0]+"%",top:villageGuardianPoint.xy[1]+"%"}} aria-label={l("Guardião da Vila","Village Guardian")} onClick={()=>open("village.boss")}><MapNodeIcon kind="guardian" large/></button>}
 </div></div><p>{next?l(...next.name):guardianReady?l("O Guardião está disponível na prévia.","The Guardian is available in the preview."):l("Percurso simulado concluído.","Simulated route completed.")}</p>{guardianReady&&<button onClick={()=>open("village.boss")}>{l("Desafio do Guardião","Guardian challenge")}</button>}{!pack&&<p role="status">{l("Pack inválido: percurso bloqueado.","Invalid pack: route locked.")}</p>}</>}
 {room&&<RoomExperience kind={room} variant={target} approved={[...done,"island.greet","island.courtesy","island.name","island.identify","island.have","island.need","island.location","island.help","island.boss"]} preview onExit={()=>setRoom(null)}/>}
 </section>;
}

