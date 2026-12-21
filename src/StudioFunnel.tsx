import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {funnelSteps} from "./lib/funnel-payload";
import type {FunnelEvent} from "./lib/funnel-payload";
type Summary={events:{source:string;event:FunnelEvent;visitors:number}[];cohort:{visitors:number;returned:number}|null;medianFirstAnswerMs:number|null};
const names:Record<FunnelEvent,[string,string]>={demo_started:["Abriu","Opened"],first_answer:["Primeira resposta","First answer"],mission_completed:["Missão concluída","Mission done"],account_created:["Conta criada","Account created"],review_completed:["Revisão feita","Review done"]};
export function StudioFunnel(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [data,setData]=useState<Summary|null>(null),[days,setDays]=useState(30),[busy,setBusy]=useState(false),[error,setError]=useState(false),[source,setSource]=useState("");
 async function refresh(){if(!supabase||busy)return;setBusy(true);setError(false);try{const r=await supabase.functions.invoke("guardian-audio-beta",{body:{action:"funnel-summary",days}});if(r.error||!r.data?.funnel)setError(true);else setData(r.data.funnel as Summary);}catch{setError(true);}setBusy(false);}
 useEffect(()=>{void refresh();},[days]);
 const sources=[...new Set((data?.events??[]).map(e=>e.source))];
 const counts:Partial<Record<FunnelEvent,number>>={};for(const e of data?.events??[])if(!source||e.source===source)counts[e.event]=(counts[e.event]??0)+e.visitors;
 const steps=funnelSteps(counts);
 return <section className="studio-card"><h4>{l("Funil de entrada","Entry funnel")}</h4>
  <label>{l("Período","Period")} <select value={days} onChange={e=>setDays(Number(e.target.value))}>{[7,30,90].map(d=><option key={d} value={d}>{d} {l("dias","days")}</option>)}</select></label>{" "}
  <label>{l("Origem","Source")} <select value={source} onChange={e=>setSource(e.target.value)}><option value="">{l("Todas","All")}</option>{sources.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
  <table><tbody>{steps.map(s=><tr key={s.event}><td>{names[s.event][locale==="en-GB"?1:0]}</td><td>{s.visitors}</td><td>{s.fromPrevious===null?"":s.fromPrevious+"%"}</td></tr>)}<tr><td>{l("Revisões feitas","Reviews done")}</td><td>{counts.review_completed??0}</td><td/></tr></tbody></table>
  {data&&<p><small>{l("Voltaram em outro dia","Returned on another day")}: {data.cohort?.returned??0}/{data.cohort?.visitors??0} · {l("Mediana até a 1ª resposta","Median to first answer")}: {data.medianFirstAnswerMs===null?"—":Math.round(data.medianFirstAnswerMs/1000)+"s"}</small></p>}
  <button type="button" className="secondary" disabled={busy} onClick={()=>void refresh()}>{busy?l("Atualizando…","Refreshing…"):l("Atualizar","Refresh")}</button>{error&&<small role="status"> {l("Indisponível: rode a migração e publique a função.","Unavailable: run the migration and deploy the function.")}</small>}
 </section>;
}
