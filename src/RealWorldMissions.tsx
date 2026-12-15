import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {loadLessonHistory} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {eligibleWorldMissions,missionsKey,parseMissionChecks,worldMissions} from "./lib/real-world-missions";
import type {KnowledgeState} from "./lib/adaptive-knowledge";
import {PageHeader} from "./PageHeader";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
import "./real-world-missions.css";
export function RealWorldMissions({adventure,world,onExit}:{adventure:Adventure;world:string;onExit:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt,key=missionsKey(adventure.id,adventure.target_locale,world);
 const [history,setHistory]=useState<ReviewHistory|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[real,setReal]=useState(false),[checks,setChecks]=useState<string[]>(()=>{try{return parseMissionChecks(JSON.parse(localStorage.getItem(key)??"null"),world);}catch{return [];}});
 useEffect(()=>{let alive=true;setFailed(false);setHistory(null);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;};},[adventure.id,adventure.target_locale,retry]);
 const evidence:Record<string,KnowledgeState>={};if(history){for(const id of history.known)evidence[id]="taught";for(const e of history.events)if(e.result==="correct"&&history.known.includes(e.item_id))evidence[e.item_id]="practised";}
 const available=eligibleWorldMissions(world,evidence),total=worldMissions.filter(m=>m.world===world).length;
 function toggle(id:string){const next=checks.includes(id)?checks.filter(x=>x!==id):[...checks,id];setChecks(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{}}
 return <section className="practice real-missions"><PageHeader title={l("Missões do mundo","World missions")} onBack={onExit}/><RuneCompanion say={l("Vamos levar o idioma para fora de Lexoland? Estas missões são opcionais.","Shall we take the language outside Lexoland? These missions are optional.")}/>{failed?<><p role="status">{l("Não conseguimos verificar seu repertório.","Could not check your learning history.")}</p><button className="secondary" onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:!history?<p role="status">{l("Carregando…","Loading…")}</p>:<><label className="mission-opportunity"><input type="checkbox" checked={real} onChange={e=>setReal(e.target.checked)}/>{l("Tenho oportunidade de falar o idioma com alguém","I have an opportunity to speak the language with someone")}</label><p className="mission-progress">{available.filter(m=>checks.includes(m.id)).length}/{total} {l("missões realizadas","missions completed")}</p>{available.map(m=><label key={m.id} className="mission-card"><input type="checkbox" checked={checks.includes(m.id)} onChange={()=>toggle(m.id)}/><span><strong>{en?m.en:m.pt}</strong><small>{(real?m.real:m.alternative)[en?1:0]}</small></span></label>)}{available.length<total&&<p className="hint">{l("Novas missões aparecem conforme você pratica mais expressões.","New missions appear as you practise more phrases.")}</p>}{total===0&&<p>{l("As missões deste mundo ainda estão em preparação.","This world's missions are still in preparation.")}</p>}<small className="hint">{l("Você marca suas próprias experiências. Isso não altera avaliações ou desbloqueios. Salvo neste dispositivo.","You tick your own experiences. This does not affect assessments or unlocks. Saved on this device.")}</small></>}</section>;
}
