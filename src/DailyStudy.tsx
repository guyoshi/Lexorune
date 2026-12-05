import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {parseRoute} from "./lib/locale-route";
import type {RoutePhase} from "./lib/locale-route";
import {dailyPlan} from "./lib/study-session";
import type {DueApproval} from "./lib/study-session";
import {earlyPhases,support} from "./lib/early-island";
export function DailyStudy({adventure,onStudy,onPack,onExit}:{adventure:Adventure;onStudy:(id:string)=>void;onPack:()=>void;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [minutes,setMinutes]=useState<5|15|30>(adventure.daily_minutes),[route,setRoute]=useState<RoutePhase[]|null>(null),[approvals,setApprovals]=useState<DueApproval[]>([]),[error,setError]=useState(false);
 useEffect(()=>{let alive=true;const client=supabase;void(async()=>{try{if(!client)throw Error();const r=await client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id});const a=await client.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0");if(r.error||a.error)throw Error();if(alive){setRoute(parseRoute(r.data));setApprovals(a.data as DueApproval[]);}}catch{if(alive)setError(true);}})();return()=>{alive=false;};},[adventure.id,adventure.target_locale]);
 const plan=route?dailyPlan(route,approvals,minutes):null,title=(id:string)=>{const p=earlyPhases.find(x=>x.id===id);return p?support(p.title,locale):id;};
 return <section><h2 id="heading">{l("Estudar hoje","Study today")}</h2><div className="choices">{([5,15,30] as const).map(n=><button key={n} className={"choice "+(n===minutes?"selected":"")} aria-pressed={n===minutes} onClick={()=>setMinutes(n)}>{n} min</button>)}</div><p className="hint">{l("Plano sugerido, sem cronômetro obrigatório. Você pode parar e retomar.","Suggested plan, no compulsory timer. You can stop and resume.")}</p>{plan&&<>{plan.review&&<button onClick={()=>onStudy(plan.review!)}>↻ {l("Revisar","Review")} · {title(plan.review)}</button>}{plan.learn&&<button className="secondary" onClick={()=>onStudy(plan.learn!)}>▶ {l("Aprender / aplicar","Learn / apply")} · {title(plan.learn)}</button>}{!plan.learn&&!plan.review&&<button onClick={onPack}>{l("Preparar personalização","Prepare personalisation")}</button>}{plan.apply&&<p>{l("Ao concluir a prática, faça o desafio e, se quiser, converse com a IA.","After practice, try the challenge and optionally chat with AI.")}</p>}</>}{!plan&&!error&&<p role="status">{l("Carregando…","Loading…")}</p>}{error&&<p role="alert">{l("Não foi possível carregar o plano.","Could not load plan.")}</p>}<button className="secondary" onClick={onExit}>{l("Voltar","Back")}</button></section>;
}
