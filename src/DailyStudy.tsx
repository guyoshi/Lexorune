import {PageHeader} from "./PageHeader";
import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {parseRoute} from "./lib/locale-route";
import type {RoutePhase} from "./lib/locale-route";
import {dailyPlan,stageNextAction} from "./lib/study-session";
import type {DueApproval,StageRunSummary} from "./lib/study-session";
import {earlyPhases,support} from "./lib/early-island";
export function DailyStudy({adventure,onStudy,onPack,onExit}:{adventure:Adventure;onStudy:(id:string,minutes:5|15|30)=>void;onPack:()=>void;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [minutes,setMinutes]=useState<5|15|30>(adventure.daily_minutes),[route,setRoute]=useState<RoutePhase[]|null>(null),[approvals,setApprovals]=useState<DueApproval[]>([]),[error,setError]=useState(false),[runs,setRuns]=useState<(StageRunSummary&{phase_id:string})[]>([]);
 useEffect(()=>{let alive=true;const client=supabase;void(async()=>{try{if(!client)throw Error();const r=await client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id});const a=await client.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0");const rs=await client.from("island_study_runs").select("phase_id,mode,completed_at,passed").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0");if(r.error||a.error||rs.error)throw Error();if(alive){setRoute(parseRoute(r.data));setApprovals(a.data as DueApproval[]);setRuns(rs.data as (StageRunSummary&{phase_id:string})[]);}}catch{if(alive)setError(true);}})();return()=>{alive=false;};},[adventure.id,adventure.target_locale]);
 const plan=route?dailyPlan(route,approvals,minutes):null,action=plan?.learn?stageNextAction(runs.filter(r=>r.phase_id===plan.learn),approvals.some(a=>a.phase_id===plan.learn),false):null,title=(id:string)=>{const p=earlyPhases.find(x=>x.id===id);return p?support(p.title,locale):id;};
 return <section><PageHeader title={l("Estudar hoje","Study today")} onBack={onExit}/><div className="choices">{([5,15,30] as const).map(n=><button key={n} className={"choice "+(n===minutes?"selected":"")} aria-pressed={n===minutes} onClick={()=>setMinutes(n)}>{n} min</button>)}</div><p className="hint">{l("Plano sugerido, sem cronômetro obrigatório. Você pode parar e retomar.","Suggested plan, no compulsory timer. You can stop and resume.")}</p>{plan&&<>{plan.review&&<button onClick={()=>onStudy(plan.review!,minutes)}>↻ {l("Revisar","Review")} · {title(plan.review)}</button>}{plan.learn&&<button className="secondary" onClick={()=>onStudy(plan.learn!,minutes)}>▶ {action==="transfer"?l("Continuar fase","Continue stage"):action==="review"?l("Revisar (opcional)","Review (optional)"):l("Aprender","Learn")} · {title(plan.learn)}</button>}{!plan.learn&&!plan.review&&<button onClick={onPack}>{l("Continuar aventura","Continue adventure")}</button>}{plan.apply&&<p>{l("Siga as etapas da fase até o desafio.","Follow the stage steps through to the challenge.")}</p>}</>}{!plan&&!error&&<p role="status">{l("Carregando…","Loading…")}</p>}{error&&<p role="alert">{l("Não foi possível carregar o plano.","Could not load plan.")}</p>}</section>;
}
