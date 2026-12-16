import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {loadLessonHistory} from "./lib/lesson-history";
import type {ReviewHistory} from "./lib/lesson-history";
import {eligibleWorldMissions,missionsKey,parseMissionChecks,worldMissions} from "./lib/real-world-missions";
import {practisedLexicalEvidence} from "./lib/lexical-evidence";
import {PageHeader} from "./PageHeader";
import {Tip} from "./Tip";
import {loadMissionChecks,saveMissionChecks} from "./lib/real-world-missions-account";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import "./real-world-missions.css";
export function RealWorldMissions({adventure,world,onExit}:{adventure:Adventure;world:string;onExit:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt,key=missionsKey(adventure.id,adventure.target_locale,world);
 const [history,setHistory]=useState<ReviewHistory|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[real,setReal]=useState(false),[checks,setChecks]=useState<string[]>(()=>{try{return parseMissionChecks(JSON.parse(localStorage.getItem(key)??"null"),world);}catch{return [];}});
 useEffect(()=>{let alive=true;void loadMissionChecks(adventure.id,adventure.target_locale,world).then(c=>{if(alive)setChecks(c);});return()=>{alive=false;};},[adventure.id,adventure.target_locale,world]);
 useEffect(()=>{let alive=true;setFailed(false);setHistory(null);void loadLessonHistory(adventure).then(h=>{if(alive)setHistory(h);}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;};},[adventure.id,adventure.target_locale,retry]);
 const evidence=history?practisedLexicalEvidence(history.known,history.events):{};
 const available=eligibleWorldMissions(world,evidence),total=worldMissions.filter(m=>m.world===world).length,completed=available.filter(m=>checks.includes(m.id)).length;
 function toggle(id:string){const next=checks.includes(id)?checks.filter(x=>x!==id):[...checks,id];setChecks(next);void saveMissionChecks(adventure.id,adventure.target_locale,world,next);}
 return <section className="practice real-missions">
  <PageHeader title={l("Missões do mundo","World missions")} onBack={onExit} actions={<Tip kind="info" label={l("Sobre as missões","About missions")}>{l("Pratique o que aprendeu com pessoas reais, fora do jogo: em lojas, na rua, com amigos ou colegas que falam o idioma. Marque as que você fez.","Practise what you have learnt with real people outside the game: in shops, on the street, with friends or colleagues who speak the language. Tick the ones you have done.")}</Tip>}/>
  {failed?<><p role="status">{l("Não conseguimos verificar seu repertório.","Could not check your learning history.")}</p><button className="secondary" onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:!history?<p role="status">{l("Carregando…","Loading…")}</p>:<>
   <div className="mission-summary"><RuneIcon name="check"/><span>{l("Opcionais","Optional")}</span><strong aria-label={l("Missões realizadas","Missions completed")+`: ${completed}/${total}`}>{completed}/{total}</strong>{total>0&&<progress value={completed} max={total} aria-label={l("Progresso das missões","Mission progress")}/>}</div>
   {total>0&&<div className="mission-opportunity-row"><label className="mission-opportunity"><input type="checkbox" checked={real} onChange={e=>setReal(e.target.checked)}/><span>{l("Posso praticar com alguém","I can practise with someone")}</span></label><Tip label={l("Como praticar","How to practise")}>{l("Sem alguém para praticar? Desmarque e veja missões para fazer sozinho.","No one to practise with? Untick to see missions you can do alone.")}</Tip></div>}
   <div className="mission-list">{available.map(m=><article key={m.id} className="mission-card" data-completed={checks.includes(m.id)}>
    <label className="mission-task"><input type="checkbox" checked={checks.includes(m.id)} onChange={()=>toggle(m.id)}/><span>{(real?m.actionReal:m.actionAlternative)[en?1:0]}</span></label>
    <Tip label={l("Detalhes da missão","Mission details")+`: ${en?m.en:m.pt}`}>{(real?m.real:m.alternative)[en?1:0]}</Tip>
   </article>)}</div>
   {total>0&&available.length===0&&<p className="mission-empty" role="status"><RuneIcon name="lock"/> {l("Pratique mais expressões para liberar missões.","Practise more phrases to unlock missions.")}</p>}
   {total===0&&<p className="mission-empty">{l("Missões em preparação.","Missions in preparation.")}</p>}
  </>}
 </section>;
}
