import {useEffect,useMemo,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import type {ReviewHistory} from "./lib/lesson-history";
import {reviewCatalogueFor} from "./lib/lesson-history";
import {target} from "./lib/early-island";
import type {TargetLocale} from "./lib/study/core";
import {journalPages,localJournalTimes,localStudySlots,studySeconds} from "./lib/learning-journal";
import {loadJournalSnapshot} from "./lib/journal-sync";
import {passportEvidence} from "./lib/learning-passport";
import {supabase} from "./lib/supabase";
import {parseRoute} from "./lib/locale-route";
import type {RoutePhase} from "./lib/locale-route";
import type {DueApproval} from "./lib/study-session";
import {cinemaSources} from "./lib/collections/cinema-sources";
import {collectionCatalogue} from "./lib/collections/catalogue";
import {itemKey} from "./lib/collections/model";
import {ProfileAvatar} from "./ProfileAvatar";
import {PageHeader} from "./PageHeader";
import {useUi} from "./lib/i18n";
import "./learning-journal.css";
export function LearningJournal({adventure,history,onBack}:{adventure:Adventure;history:ReviewHistory;onBack:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt,[index,setIndex]=useState(0),variant=adventure.target_locale as TargetLocale;
 const scope=adventure.id+":"+variant;
 const [snapshot,setSnapshot]=useState<{scope:string;data:Awaited<ReturnType<typeof loadJournalSnapshot>>}|null>(null);
 useEffect(()=>{let alive=true;setIndex(0);const refresh=()=>{void loadJournalSnapshot(adventure).then(data=>{if(alive)setSnapshot({scope,data});});};refresh();window.addEventListener("online",refresh);window.addEventListener("focus",refresh);return()=>{alive=false;window.removeEventListener("online",refresh);window.removeEventListener("focus",refresh);};},[scope]);
 const data=snapshot?.scope===scope?snapshot.data:null;
 const pages=useMemo(()=>journalPages(history.events,data?.activities??localJournalTimes(adventure.id,variant),studySeconds(data?.study??localStudySlots(adventure.id,variant))),[history,scope,data]);
 const catalogue=useMemo(()=>reviewCatalogueFor(variant),[variant]),page=pages[Math.min(index,Math.max(0,pages.length-1))];
 const duration=(seconds:number)=>seconds<60?l("menos de 1 min","under 1 min"):Math.floor(seconds/60)+" min";
 return <section className="practice learning-journal"><PageHeader title={l("Meu diário","My journal")} onBack={onBack}/>{!page?<p>{l("Suas primeiras experiências aparecerão aqui.","Your first experiences will appear here.")}</p>:<><article className="journal-paper" key={page.day}><header><span>✦ Lexoland ✦</span><h2>{new Intl.DateTimeFormat(en?"en-GB":"pt-BR",{dateStyle:"long"}).format(new Date(page.day+"T12:00:00"))}</h2></header>{page.practised.length>0&&<><h3>{l("Hoje pratiquei…","Today I practised…")}</h3><div className="journal-words">{page.practised.filter(id=>catalogue.has(id)).map(id=><span key={id}>{target(catalogue.get(id)!,variant)}</span>)}</div><p>{page.attempts} {l("respostas registradas","recorded responses")} · {page.correct.length} {l("expressões com algum acerto","items with a correct response")}</p></>}{page.studySeconds!==null&&<p><strong>{l("Tempo ativo de estudo","Active study time")}</strong> · {duration(page.studySeconds)}</p>}{page.activities.map(a=>{const item=collectionCatalogue.find(x=>itemKey(x)===a.id&&x.locale===variant)??cinemaSources.find(x=>"external-"+x.id+":v1"===a.id&&x.locale===variant);return item?<p key={a.kind+a.id}><strong>{a.kind==="games"?l("Joguei","I played"):a.kind==="library"?l("Explorei a leitura","I explored the book"):l("Explorei o cinema","I explored the cinema")}</strong> · <em>{item.title}</em> · {duration(new Set(a.slots).size*5)}</p>:null;})}<footer>{l("Cada página é parte da sua aventura.","Each page is part of your adventure.")}</footer></article><nav className="journal-pages" aria-label={l("Páginas","Pages")}><button className="secondary" disabled={index>=pages.length-1} onClick={()=>setIndex(i=>i+1)}>{l("Mais antiga","Older")}</button><span>{index+1} / {pages.length}</span><button className="secondary" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>{l("Mais recente","Newer")}</button></nav><small className="hint">{data?.connected?l("Dados da conta consultados. Tempos aproximados; registros antigos podem não ter duração.","Account records loaded. Times are approximate; older entries may have no duration."):l("Tempos locais ou sincronização ainda não confirmada. Registros antigos podem não ter duração.","Local times or sync not yet confirmed. Older entries may have no duration.")}</small></>}</section>;
}
export function LearningPassport({profile,adventure,history,onBack}:{profile?:Profile;adventure:Adventure;history:ReviewHistory;onBack:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt;
 const scope=adventure.id+":"+adventure.target_locale;
 const [receipts,setReceipts]=useState<{scope:string;route:RoutePhase[];approvals:DueApproval[]}|null>(null);
 useEffect(()=>{let alive=true;if(supabase)void Promise.all([supabase.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}),supabase.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0")]).then(([route,approvals])=>{if(alive&&!route.error&&!approvals.error)try{setReceipts({scope,route:parseRoute(route.data),approvals:approvals.data??[]});}catch{}}).catch(()=>{});return()=>{alive=false;};},[scope]);
 const evidence=passportEvidence(history.known,history.events,receipts?.scope===scope?receipts.route:[],receipts?.scope===scope?receipts.approvals:[]);
 const correct=history.events.filter(e=>e.result==="correct"&&!e.error_kind&&!e.grammar_error),counts=new Map<string,Set<string>>();for(const e of correct){const set=counts.get(e.modality)??new Set<string>();set.add(e.item_id);counts.set(e.modality,set);}
 const skills=[["recognition",l("Reconhecimento","Recognition")],["listening",l("Escuta","Listening")],["writing",l("Escrita","Writing")],["speaking",l("Fala registrada","Recorded speaking")]];
 return <section className="practice"><PageHeader title={l("Meu passaporte","My passport")} onBack={onBack}/><article className="learning-passport"><header><strong>LEXOLAND</strong><small>{l("PASSAPORTE DE APRENDIZAGEM","LEARNING PASSPORT")}</small></header><div className="passport-identity">{profile&&<ProfileAvatar user={profile.user_id} size={64}/>}<div><h2>{profile?.display_name||l("Aventureiro","Explorer")}</h2><p>{l("Idioma-alvo","Target language")} · {adventure.target_locale}</p></div></div><div className="passport-skills">{skills.map(([key,label])=><div key={key}><small>{label}</small><strong>{counts.get(key)?.size??0}</strong></div>)}</div><p>{history.known.length} {l("expressões encontradas","expressions encountered")}</p>{evidence.length>0&&<details className="passport-capabilities"><summary>{l("Minhas habilidades","My abilities")}</summary>{evidence.map(e=><div key={e.id} className="passport-capability"><strong>{e.label[en?1:0]}</strong><small>{l("Escuta","Listening")} {e.listening}/{e.units.length} · {l("Fala","Speaking")} {e.speaking}/{e.units.length} · {l("Escrita","Writing")} {e.writing}/{e.units.length}</small>{e.retained&&<span>{l("Retenção da fase confirmada","Stage retention confirmed")}</span>}</div>)}<small>{l("Amostras de expressões com acerto recente por modalidade; não equivalem a domínio de toda a habilidade.","Sample expressions with a recent correct result per skill; not mastery of the whole ability.")}</small></details>}<small>{l("Registros de acerto por modalidade, não certificação ou nível de fluência.","Recorded correct responses by skill, not certification or fluency level.")}</small></article></section>;
}
