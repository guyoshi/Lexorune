import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {loadLessonHistory} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {eligibleWorldMissions,missionsKey,parseMissionChecks,worldMissions} from "./lib/real-world-missions";
import type {KnowledgeState} from "./lib/adaptive-knowledge";
import {PageHeader} from "./PageHeader";
import {Tip} from "./Tip";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import "./real-world-missions.css";
export function RealWorldMissions({adventure,world,onExit}:{adventure:Adventure;world:string;onExit:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt,key=missionsKey(adventure.id,adventure.target_locale,world);
 const [history,setHistory]=useState<ReviewHistory|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[real,setReal]=useState(false),[checks,setChecks]=useState<string[]>(()=>{try{return parseMissionChecks(JSON.parse(localStorage.getItem(key)??"null"),world);}catch{return [];}});
 useEffect(()=>{let alive=true;setFailed(false);setHistory(null);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;};},[adventure.id,adventure.target_locale,retry]);
 const evidence:Record<string,KnowledgeState>={};if(history){for(const id of history.known)evidence[id]="taught";for(const e of history.events)if(e.result==="correct"&&history.known.includes(e.item_id))evidence[e.item_id]="practised";}
 const available=eligibleWorldMissions(world,evidence),total=worldMissions.filter(m=>m.world===world).length,completed=available.filter(m=>checks.includes(m.id)).length;
 function toggle(id:string){const next=checks.includes(id)?checks.filter(x=>x!==id):[...checks,id];setChecks(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{}}
 return <section className="practice real-missions">
  <PageHeader title={l("Missões do mundo","World missions")} onBack={onExit} actions={<Tip kind="info" label={l("Sobre as missões","About missions")}>{l("Missões opcionais para praticar fora de Lexoland. Novas missões aparecem conforme você pratica mais expressões. Marque suas próprias experiências: elas não alteram avaliações ou desbloqueios. As marcações são salvas neste dispositivo.","Optional missions to practise outside Lexoland. New missions appear as you practise more phrases. Tick your own experiences: they do not affect assessments or unlocks. Your ticks are saved on this device.")}</Tip>}/>
  {failed?<><p role="status">{l("Não conseguimos verificar seu repertório.","Could not check your learning history.")}</p><button className="secondary" onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:!history?<p role="status">{l("Carregando…","Loading…")}</p>:<>
   <div className="mission-summary"><RuneIcon name="check"/><span>{l("Opcionais","Optional")}</span><strong aria-label={l("Missões realizadas","Missions completed")+`: ${completed}/${total}`}>{completed}/{total}</strong>{total>0&&<progress value={completed} max={total} aria-label={l("Progresso das missões","Mission progress")}/>}</div>
   {total>0&&<div className="mission-opportunity-row"><label className="mission-opportunity"><input type="checkbox" checked={real} onChange={e=>setReal(e.target.checked)}/><span>{l("Posso praticar com alguém","I can practise with someone")}</span></label><Tip label={l("Como praticar","How to practise")}>{l("Desmarque para ver missões que você pode realizar sozinho. Não é necessário falar com desconhecidos.","Untick to see missions you can do on your own. You do not need to speak to strangers.")}</Tip></div>}
   <div className="mission-list">{available.map(m=><article key={m.id} className="mission-card" data-completed={checks.includes(m.id)}>
    <label className="mission-task"><input type="checkbox" checked={checks.includes(m.id)} onChange={()=>toggle(m.id)}/><span>{(real?m.actionReal:m.actionAlternative)[en?1:0]}</span></label>
    <Tip label={l("Detalhes da missão","Mission details")+`: ${en?m.en:m.pt}`}>{(real?m.real:m.alternative)[en?1:0]}</Tip>
   </article>)}</div>
   {total>0&&available.length===0&&<p className="mission-empty" role="status"><RuneIcon name="lock"/> {l("Pratique mais expressões para liberar missões.","Practise more phrases to unlock missions.")}</p>}
   {total===0&&<p className="mission-empty">{l("Missões em preparação.","Missions in preparation.")}</p>}
  </>}
 </section>;
}
