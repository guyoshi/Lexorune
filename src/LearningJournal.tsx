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
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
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
 const day=page?new Date(page.day+"T12:00:00"):null,fmt=(o:Intl.DateTimeFormatOptions)=>day?new Intl.DateTimeFormat(en?"en-GB":"pt-BR",o).format(day):"";
 const words=page?page.practised.filter(id=>catalogue.has(id)):[],acts=page?page.activities.map(a=>{const item=collectionCatalogue.find(x=>itemKey(x)===a.id&&x.locale===variant)??cinemaSources.find(x=>"external-"+x.id+":v1"===a.id&&x.locale===variant);return item?{key:a.kind+a.id,kind:a.kind,title:item.title,min:new Set(a.slots).size*5}:null;}).filter(Boolean) as {key:string;kind:string;title:string;min:number}[]:[];
 return <section className="practice learning-journal"><PageHeader title={l("Meu diário","My journal")} onBack={onBack}/>{!page?<p>{l("Suas primeiras experiências aparecerão aqui.","Your first experiences will appear here.")}</p>:<><article className="journal-paper" key={page.day}><header><span className="journal-brand">✦ Lexoland ✦</span><small>{fmt({weekday:"long"})}</small><h2>{fmt({day:"numeric",month:"long"})}<em>{fmt({year:"numeric"})}</em></h2></header>
 {(page.attempts>0||page.studySeconds!==null)&&<div className="journal-stats">{page.attempts>0&&<div><b>{page.attempts}</b><span>{l("respostas","answers")}</span></div>}{page.practised.length>0&&<div><b>{page.correct.length}</b><span>{l("com acerto","correct")}</span></div>}{page.studySeconds!==null&&<div><b>{duration(page.studySeconds)}</b><span>{l("de estudo","studying")}</span></div>}</div>}
 {words.length>0&&<><h3>{l("Hoje pratiquei…","Today I practised…")}</h3><div className="journal-words">{words.map(id=><span key={id}>{target(catalogue.get(id)!,variant)}</span>)}</div></>}
 {acts.length>0&&<ul className="journal-acts">{acts.map(a=><li key={a.key}><b>{a.kind==="games"?l("Joguei","I played"):a.kind==="library"?l("Li","I read"):l("Assisti","I watched")}</b> <em>{a.title}</em> <small>{duration(a.min)}</small></li>)}</ul>}
 <footer>{l("Cada página é parte da sua aventura.","Each page is part of your adventure.")}</footer></article>
 <nav className="journal-pages" aria-label={l("Páginas","Pages")}><button type="button" className="secondary" aria-label={l("Página mais antiga","Older page")} disabled={index>=pages.length-1} onClick={()=>setIndex(i=>i+1)}><RuneIcon name="chevronback"/></button><span>{index+1} / {pages.length}</span><button type="button" className="secondary journal-next" aria-label={l("Página mais recente","Newer page")} disabled={index===0} onClick={()=>setIndex(i=>i-1)}><RuneIcon name="chevronback"/></button></nav>
 <Tip>{data?.connected?l("Dados da conta consultados. Tempos aproximados; registros antigos podem não ter duração.","Account records loaded. Times are approximate; older entries may have no duration."):l("Tempos locais ou sincronização ainda não confirmada. Registros antigos podem não ter duração.","Local times or sync not yet confirmed. Older entries may have no duration.")}</Tip></>}</section>;
}
export function LearningPassport({profile,adventure,history,onBack}:{profile?:Profile;adventure:Adventure;history:ReviewHistory;onBack:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt;
 const scope=adventure.id+":"+adventure.target_locale;
 const [receipts,setReceipts]=useState<{scope:string;route:RoutePhase[];approvals:DueApproval[]}|null>(null);
 useEffect(()=>{let alive=true;if(supabase)void Promise.all([supabase.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}),supabase.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0")]).then(([route,approvals])=>{if(alive&&!route.error&&!approvals.error)try{setReceipts({scope,route:parseRoute(route.data),approvals:approvals.data??[]});}catch{}}).catch(()=>{});return()=>{alive=false;};},[scope]);
 const evidence=passportEvidence(history.known,history.events,receipts?.scope===scope?receipts.route:[],receipts?.scope===scope?receipts.approvals:[]);
 const correct=history.events.filter(e=>e.result==="correct"&&!e.error_kind&&!e.grammar_error),counts=new Map<string,Set<string>>();for(const e of correct){const set=counts.get(e.modality)??new Set<string>();set.add(e.item_id);counts.set(e.modality,set);}
 const skills=[["recognition",l("Reconhecimento","Recognition")],["listening",l("Escuta","Listening")],["writing",l("Escrita","Writing")],["speaking",l("Fala registrada","Recorded speaking")]];
 const icons:Record<string,string>={recognition:"brain",listening:"sound",writing:"edit",speaking:"mic"},langs:Record<string,[string,string]>={"es-ES":["Espanhol · Espanha","Spanish · Spain"],"en-GB":["Inglês · Reino Unido","English · UK"],"en-US":["Inglês · EUA","English · US"],"es-MX":["Espanhol · México","Spanish · Mexico"]};
 const lang=langs[adventure.target_locale]?.[en?1:0]??adventure.target_locale;
 return <section className="practice"><PageHeader title={l("Meu passaporte","My passport")} onBack={onBack}/><article className="learning-passport"><header><strong>LEXOLAND</strong><small>{l("PASSAPORTE","PASSPORT")}</small></header><div className="passport-identity">{profile&&<ProfileAvatar user={profile.user_id} size={72}/>}<div><h2>{profile?.display_name||l("Aventureiro","Explorer")}</h2><p>{lang}</p></div></div><div className="passport-skills">{skills.map(([key,label])=><div key={key}><RuneIcon name={icons[key]}/><strong>{counts.get(key)?.size??0}</strong><small>{label}</small></div>)}</div><p className="passport-found"><b>{history.known.length}</b> {l("expressões encontradas","expressions found")}</p>{evidence.length>0&&<div className="passport-capabilities"><h3>{l("Minhas habilidades","My abilities")}</h3>{evidence.map(e=><div key={e.id} className="passport-capability"><strong>{e.label[en?1:0]}</strong><div className="passport-bars">{([["listening",l("Escuta","Listening"),e.listening],["speaking",l("Fala","Speaking"),e.speaking],["writing",l("Escrita","Writing"),e.writing]] as [string,string,number][]).map(([k,n,v])=><span key={k}><i style={{width:(e.units.length?Math.round(100*v/e.units.length):0)+"%"}}/><em>{n} {v}/{e.units.length}</em></span>)}</div>{e.retained&&<small className="passport-kept">✓ {l("Retenção confirmada","Retention confirmed")}</small>}</div>)}</div>}<Tip>{l("Registros de acerto por modalidade e amostras de expressões com acerto recente. Não são certificação, nível de fluência nem domínio de toda a habilidade.","Recorded correct responses by skill, with sample expressions. Not a certification, fluency level or mastery of the whole ability.")}</Tip></article></section>;
}
