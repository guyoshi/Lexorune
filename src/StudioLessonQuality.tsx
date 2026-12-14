import {Tip} from "./Tip";
import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {invokeStudio} from "./lib/studio-access";
import {earlyPhases,target} from "./lib/early-island";
import type {TargetLocale} from "./lib/early-island";

type Row={phase:string;variant:TargetLocale;mode:string;attempts:number;correct:number;notes:number;incorrect:number;repeated:number;runs:number;inactive:number};
type Sample={key:string;phase:string;variant:TargetLocale;mode:string;step:string;revision:string;answer:string;result:"correct"|"incorrect"|"note";occurrences:number;decision:"pending"|"valid"|"spelling"|"wrong"};
type Report={enabled:boolean;days:number;rows:Row[];samples:Sample[];suppressed:boolean};
const locales=["all","en-GB","en-US","es-ES","es-MX"] as const;
export function StudioLessonQuality(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [report,setReport]=useState<Report|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(false),[filter,setFilter]=useState<typeof locales[number]>("all"),[pending,setPending]=useState<string|null>(null);
 async function load(){setBusy(true);setError(false);try{const r=await invokeStudio({action:"quality_snapshot"});if(r.error||r.data?.admin!==true||!Array.isArray(r.data.report?.rows)||!Array.isArray(r.data.report?.samples))throw Error();setReport(r.data.report);}catch{setReport(null);setError(true);}finally{setBusy(false);}}
 useEffect(()=>{void load();},[]);
 async function classify(s:Sample,decision:Sample["decision"]){if(pending||busy)return;setPending(s.key);setError(false);try{const r=await invokeStudio({action:"quality_classify",key:s.key,decision});if(r.error||r.data?.saved!==true)throw Error();await load();}catch{setError(true);}finally{setPending(null);}}
 const rows=(report?.rows??[]).filter(r=>filter==="all"||r.variant===filter),samples=(report?.samples??[]).filter(r=>filter==="all"||r.variant===filter),sum=(k:"attempts"|"correct"|"notes"|"incorrect"|"repeated"|"runs"|"inactive")=>rows.reduce((n,r)=>n+r[k],0);
 const percent=(n:number,d:number)=>d?Math.round(n/d*100)+"%":"–";
 const phaseName=(id:string)=>{const p=earlyPhases.find(x=>x.id===id);return p?.title[locale==="en-GB"?"en":"pt"]??id;};
 const expected=(s:Sample)=>{const chunk=earlyPhases.find(p=>p.id===s.phase)?.chunks.find(c=>s.step.endsWith("."+c.id));return chunk?target(chunk,s.variant):l("Consultar versão autoral","Check authored revision");};
 const decisionLabel=(d:Sample["decision"])=>({pending:l("A revisar","To review"),valid:l("Variante válida","Valid variant"),spelling:l("Observação de escrita","Spelling note"),wrong:l("Incorreta","Incorrect")})[d];
 return <section className="studio-card lesson-quality"><h3>{l("Qualidade das aulas","Lesson quality")}</h3><Tip kind="info">{l("Investigue repetições, dificuldade e respostas rejeitadas. Indicadores não comprovam tédio nem domínio.","Investigate repetition, difficulty and rejected answers. Indicators do not prove boredom or mastery.")}</Tip><div className="optional-pair"><label>{l("Variante","Variety")}<select value={filter} onChange={e=>setFilter(e.currentTarget.value as typeof filter)}>{locales.map(x=><option key={x} value={x}>{x==="all"?l("Todas","All"):x}</option>)}</select></label><button className="secondary" disabled={busy||!!pending} onClick={()=>void load()}>{l("Atualizar","Refresh")}</button></div>
 {busy&&!report&&<p role="status">{l("Carregando…","Loading…")}</p>}
 {error&&<p role="alert">{l("Dados indisponíveis. O serviço de qualidade pode ainda não estar instalado.","Data unavailable. The quality service may not be installed yet.")}</p>}
 {report&&<><Tip kind="info">{l("Últimos","Last")} {report.days} {l("dias · somente grupos com pelo menos cinco alunos distintos.","days · only groups with at least five distinct learners.")}</Tip><div className="studio-stats">
 {[[l("Respostas avaliadas","Graded answers"),sum("attempts")],[l("Acertos","Correct"),percent(sum("correct"),sum("attempts"))],[l("Notas de escrita","Spelling notes"),sum("notes")],[l("Repetições de atividades","Repeated activities"),sum("repeated")],[l("Sessões paradas há 24h","Runs inactive for 24h"),sum("inactive")]].map(([label,value])=><div className="studio-card" key={label}><small>{label}</small><strong>{rows.length?value:"–"}</strong></div>)}</div>
 {rows.length===0?<p role="status">{l("Ainda não há grupos suficientes para apresentar estatísticas.","Not enough eligible groups to display statistics yet.")}</p>:<div className="quality-phase-list">{[...rows].sort((a,b)=>b.incorrect/b.attempts-a.incorrect/a.attempts).map(r=><div className="quality-phase" key={r.phase+":"+r.variant+":"+r.mode}><div><strong>{phaseName(r.phase)}</strong><small>{r.variant} · {r.mode} · {r.attempts} {l("respostas","answers")}</small></div><div><strong>{percent(r.incorrect,r.attempts)}</strong><small>{l("incorretas","incorrect")}</small><progress max={Math.max(1,r.attempts)} value={r.incorrect}/></div></div>)}</div>}
 <h3>{l("Revisão de respostas","Answer review")}</h3><Tip kind="info">{report.enabled?l("Piloto consentido · amostras limitadas, 90 dias. Classificar não altera gabaritos nem notas anteriores.","Consented pilot · limited samples, 90 days. Classification does not change answer keys or previous grades."):l("Coleta textual desativada. As métricas acima não dependem de guardar respostas.","Text sampling disabled. The metrics above do not require storing answers.")}</Tip>
 {samples.length===0?<p>{l("Nenhuma amostra elegível disponível.","No eligible samples available.")}</p>:samples.map(s=><div className="quality-sample" key={s.key}><div><strong lang={s.variant}>{s.answer}</strong><small>{phaseName(s.phase)} · {s.variant} · {s.mode} · {s.occurrences} {l("amostras","samples")}</small></div><p>{l("Referência:","Reference:")} <span lang={s.variant}>{expected(s)}</span></p><small>{l("Resultado original","Original result")}: {decisionLabel(s.result==="note"?"spelling":s.result==="correct"?"valid":"wrong")} · {s.revision}</small><label>{l("Revisão editorial","Editorial review")}<select value={s.decision} disabled={busy||!!pending} onChange={e=>void classify(s,e.currentTarget.value as Sample["decision"])}>{(["pending","valid","spelling","wrong"] as const).map(d=><option value={d} key={d}>{decisionLabel(d)}</option>)}</select></label></div>)}
 </>}</section>;
}
