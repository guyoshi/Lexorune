import {PageHeader} from "./PageHeader";
import {memoryOption,styledMemoryQuestion,memoryQuestionStyles,memoryPresentation} from "./lib/memory-dialogues";
import type {MemoryQuestionStyle} from "./lib/memory-dialogues";
import {chooseCompanion} from "./lib/native-companion";
import {Tip} from "./Tip";
import "./memory-dialogues.css";
import {saveAccountMemory} from "./lib/account-memory";
import {cleanPersonalMemory,personalMemoryKeys} from "./lib/personal-memory";
import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {interestTree,changeInterest,changeDetail,nextMemoryQuestion} from "./lib/ai-exchange";
import type {Interest,Preferences} from "./lib/ai-exchange";
import {useExchangePreferences} from "./ExchangePreferences";
import {RuneCompanion} from "./RuneCompanion";
import {RuneIcon} from "./RuneIcon";
const interestLabels:Record<string,[string,string]>={games:["Jogos","Games"],films:["Filmes","Films"],travel:["Viagens","Travel"],nature:["Natureza","Nature"],food:["Gastronomia","Food"],sport:["Esporte","Sport"],reading:["Leitura","Reading"],fantasy:["Fantasia","Fantasy"],adventure:["Aventura","Adventure"],strategy:["Estratégia","Strategy"],cities:["Cidades","Cities"],parks:["Parques","Parks"],local_food:["Comida local","Local food"],team_sport:["Esportes coletivos","Team sports"],stories:["Histórias","Stories"]};


export function LearningMemory({adventure,runId,onExit,eligible=true,owner=false}:{owner?:boolean;adventure:Adventure;runId?:string;onExit?:()=>void;eligible?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,enText:string)=>en?enText:pt;
 const {prefs,setPrefs,ready,error,memoryError,revision,setRevision}=useExchangePreferences(adventure),[count,setCount]=useState<number|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[dismissed,setDismissed]=useState(false),[question,setQuestion]=useState<"interest"|"detail"|"specific"|null>(null),[specific,setSpecific]=useState(""),[style,setStyle]=useState<MemoryQuestionStyle>("direct"),[editDraft,setEditDraft]=useState<Preferences|null>(null);
 useEffect(()=>{let alive=true;setCount(null);setDismissed(false);setQuestion(null);if(!runId||!supabase)return;void(async()=>{const r=await supabase!.from("island_study_runs").select("adventure_id,phase_id").eq("user_id",adventure.user_id).eq("route_version","0.1.0").eq("mode","practice").not("completed_at","is",null);if(alive&&!r.error)setCount(new Set((r.data??[]).map(x=>x.adventure_id+":"+x.phase_id)).size);})();return()=>{alive=false;};},[adventure.id,adventure.target_locale,runId]);
 useEffect(()=>{let alive=true;if(!runId||!ready||count===null||error||memoryError)return;
 const q=nextMemoryQuestion(prefs,count,runId);if(!q){setQuestion(null);return;}
 const key=q==="specific"?prefs.interest??"travel":q==="interest"?"interest":prefs.interest==="travel"?"travelDetail":"detail";
 if(!owner){setStyle("direct");setQuestion(q);return;}
 const choices=memoryQuestionStyles.map(id=>({id,category:"question",text:styledMemoryQuestion(key,locale,adventure.target_locale,id).support}));
 void chooseCompanion(adventure.id,"memory_question",runId+":"+key+":"+locale,choices).then(id=>{if(alive){setStyle(memoryQuestionStyles.includes(id as MemoryQuestionStyle)?id as MemoryQuestionStyle:"direct");setQuestion(q);}});
 return()=>{alive=false;};
 },[runId,ready,count,owner,locale,error,memoryError,adventure.id,adventure.target_locale,prefs.personalisation_consent,prefs.memory_questions_enabled]);
 const label=(k:string)=>interestLabels[k]?.[en?1:0]??k;
 const mode=memoryPresentation(); // No verified advanced comprehension signal is available in the current route.
 const targetLocale=adventure.target_locale;
 const questionText=(key:string)=>{const q=styledMemoryQuestion(key,locale,targetLocale,style);return mode==="target"?<><span lang={targetLocale}>{q.target}</span>{q.distinct&&<Tip>{q.support}</Tip>}</>:<><span>{q.support}</span>{q.distinct&&<small className="memory-target" lang={targetLocale}>{q.target}</small>}</>;};
 const optionText=(key:string)=>{const o=memoryOption(key,locale,targetLocale);return mode==="target"?<span lang={targetLocale}>{o.target}</span>:<><span>{o.support}</span>{o.distinct&&<small className="memory-target" lang={targetLocale}>{o.target}</small>}</>;};
 async function save(p:Preferences,finish=false){if(!supabase||busy||!ready||memoryError)return;setBusy(true);setNotice("");try{const nextRevision=await saveAccountMemory(adventure.user_id,p,revision);setRevision(nextRevision);setPrefs({...p,personal_memory:cleanPersonalMemory(p.personal_memory),share_interest:false});setEditDraft(null);if(finish)setDismissed(true);else setNotice(l("Memória atualizada.","Memory updated."));}catch{setNotice(l("Não foi possível salvar. Reabra a memória e tente novamente.","Could not save. Reopen memory and try again."));}finally{setBusy(false);}}
 if(runId){if(!ready||error||memoryError||dismissed||!question||!prefs.personalisation_consent)return null;
 if(question==="specific"){const label=({travel:l("Qual lugar você sonha conhecer?","Which place do you dream of visiting?"),reading:l("Que livro ou história você adora?","Which book or story do you love?"),games:l("Qual jogo você adora?","Which game do you love?"),films:l("Qual filme ou série você adora?","Which film or series do you love?"),sport:l("Que esporte ou equipe você acompanha?","Which sport or team do you follow?"),food:l("Que prato você adora?","Which dish do you love?"),nature:l("Que lugar na natureza você gostaria de conhecer?","Which place in nature would you like to visit?")})[prefs.interest??"travel"];
 return <section className="notice"><RuneCompanion><p>{questionText(prefs.interest??"travel")}</p></RuneCompanion><small>{l("Opcional. Vou lembrar apenas do que você compartilhar.","Optional. I'll only remember what you share.")}</small><textarea maxLength={200} rows={2} value={specific} onChange={e=>setSpecific(e.target.value)} aria-label={label}/><button disabled={busy||!specific.trim()} onClick={()=>void save({...prefs,personal_memory:{...prefs.personal_memory,...cleanPersonalMemory(prefs.interest==="travel"||prefs.interest==="nature"?{dreams:[prefs.personal_memory?.dreams,l("Sonha conhecer: ","Dreams of visiting: ")+specific.trim()].filter(Boolean).join("; ")}:{interests:[prefs.personal_memory?.interests,label+" "+specific.trim()].filter(Boolean).join("; ")})},specific_question_asked:true,interest_prompt_run_id:runId},true)}>{l("Responder","Answer")}</button><button className="text-button" disabled={busy} onClick={()=>void save({...prefs,specific_question_asked:true,interest_prompt_run_id:runId},true)}>{l("Agora não","Not now")}</button>{notice&&<p role="alert">{notice}</p>}</section>;
 }const parent=question==="interest";
 const choose=(k:string)=>setPrefs(p=>parent?changeInterest(p,k as Interest):changeDetail(p,k));
 const chosen=parent?prefs.interest:prefs.interest_detail;
 return <section className="notice" aria-label={l("Conversa com Rune","Chat with Rune")}><RuneCompanion><p>{questionText(parent?"interest":prefs.interest==="travel"?"travelDetail":"detail")}</p><small>{l("É opcional. Sua escolha ajuda a personalizar futuras aulas.","Optional. Your choice helps personalise future lessons.")}</small></RuneCompanion><div className="choices">{(parent?Object.keys(interestTree):prefs.interest?interestTree[prefs.interest]:[]).map(k=><button key={k} disabled={busy} className={"choice "+(chosen===k?"selected":"")} aria-pressed={chosen===k} onClick={()=>choose(k)}>{optionText(k)}</button>)}</div><button disabled={busy||!chosen} onClick={()=>void save({...prefs,interest_question_state:parent?"answered":"complete",interest_prompt_run_id:runId},true)}>{l("Responder","Answer")}</button><button className="text-button" disabled={busy} onClick={()=>{const p=parent?changeInterest(prefs,null):changeDetail(prefs,null);void save({...p,interest_question_state:parent?"skipped":"complete",interest_prompt_run_id:runId},true);}}>{l("Prefiro não responder","Prefer not to answer")}</button>{notice&&<p role="alert">{notice}</p>}</section>;
 }
 // Settings is a memory review, not a second opportunity to ask personal questions.
 const recordedKeys=personalMemoryKeys.filter(key=>!!prefs.personal_memory?.[key]?.trim());
 const hasFacts=!!prefs.interest||recordedKeys.length>0;
 const unavailable=!ready||busy||!!memoryError||!!error;
 const fieldLabels={dreams:l("Sonhos e objetivos","Dreams and goals"),interests:l("Interesses específicos","Specific interests"),projects:l("Projetos e conquistas","Projects and achievements"),preferences:l("Preferências","Preferences")};
 return <section className="memory-overview"><PageHeader title={l("Memória de aprendizagem","Learning memory")} onBack={onExit} disabled={busy}/>
 <p className="hint">{l("O que o Lexo aprendeu sobre você ao longo da aventura.","What Lexo has learnt about you along the way.")}</p>
 {prefs.personalisation_consent&&ready&&!memoryError&&!error&&<section className="notice memory-facts">
 <h3>{l("O que Lexo sabe sobre mim","What Lexo knows about me")}</h3>
 {!hasFacts?<RuneCompanion say={l("Ainda estamos nos conhecendo! De vez em quando, vou perguntar algo durante nossa aventura. Você só responde se quiser.","We're still getting to know each other! Every now and then, I'll ask you something along our adventure. Only answer if you want to.")}/>:editDraft?<div className="memory-fact-editor">
 {prefs.interest&&<label>{l("Interesse registrado","Recorded interest")}<select disabled={busy} value={editDraft.interest??""} onChange={e=>{const value=e.target.value as Interest|"";setEditDraft(p=>p?{...changeInterest(p,value||null),interest_question_state:value?"answered":"skipped"}:p);}}><option value="">{l("Remover interesse","Remove interest")}</option>{Object.keys(interestTree).map(k=><option key={k} value={k}>{label(k)}</option>)}</select></label>}
 {prefs.interest_detail&&editDraft.interest===prefs.interest&&editDraft.interest&&<label>{l("Detalhe registrado","Recorded detail")}<select disabled={busy} value={editDraft.interest_detail??""} onChange={e=>{const value=e.target.value||null;setEditDraft(p=>p?{...changeDetail(p,value),interest_question_state:"complete"}:p);}}><option value="">{l("Remover detalhe","Remove detail")}</option>{interestTree[editDraft.interest].map(k=><option key={k} value={k}>{label(k)}</option>)}</select></label>}
 {recordedKeys.map(key=><label key={key}>{fieldLabels[key]}<textarea rows={2} maxLength={200} disabled={busy} value={editDraft.personal_memory?.[key]??""} onChange={e=>{const value=e.target.value;setEditDraft(p=>p?{...p,personal_memory:{...p.personal_memory,[key]:value}}:p);}}/></label>)}
 <small>{l("Corrija os registros existentes ou deixe um campo vazio para apagá-lo.","Correct existing entries or clear a field to delete it.")}</small>
 <div className="optional-pair"><button type="button" className="secondary" disabled={busy} onClick={()=>setEditDraft(null)}>{l("Cancelar","Cancel")}</button><button type="button" disabled={unavailable} onClick={()=>void save(editDraft)}>{l("Salvar correções","Save corrections")}</button></div>
 </div>:<>
 <dl className="memory-fact-list">{prefs.interest&&<><dt>{l("Interesse","Interest")}</dt><dd>{label(prefs.interest)}</dd></>}{prefs.interest_detail&&<><dt>{l("Detalhe","Detail")}</dt><dd>{label(prefs.interest_detail)}</dd></>}{recordedKeys.map(key=><div key={key}><dt>{fieldLabels[key]}</dt><dd>{prefs.personal_memory?.[key]}</dd></div>)}</dl>
 <button type="button" className="secondary icon-action" disabled={unavailable} onClick={()=>setEditDraft({...prefs,personal_memory:{...prefs.personal_memory}})}><RuneIcon name="edit"/>{l("Corrigir ou apagar registros","Correct or delete entries")}</button>
 </>}
 </section>}
 <section className="notice"><strong>{l("Personalização","Personalisation")}</strong><p>{prefs.personalisation_consent?l("Ativada. A memória é compartilhada entre suas aventuras e não é exportada automaticamente.","Enabled. Memory is shared across your adventures and is not automatically exported."):l("Desativada. Se ativar, Lexo poderá lembrar o que você compartilhar. Seu progresso continua salvo normalmente.","Disabled. If enabled, Lexo can remember what you share. Your learning progress is still saved as usual.")}</p>
 {prefs.personalisation_consent?<><label className="toggle"><input type="checkbox" checked={prefs.memory_questions_enabled} disabled={unavailable||!!editDraft} onChange={e=>void save({...prefs,memory_questions_enabled:e.target.checked})}/>{l("Permitir perguntas ocasionais do Lexo","Allow occasional questions from Lexo")}</label><button className="secondary" disabled={unavailable||!!editDraft} onClick={()=>{if(window.confirm(l("Desativar e apagar os detalhes pessoais de todos os seus idiomas?","Switch off and delete personal details across all your languages?")))void save({...prefs,personalisation_consent:false,memory_questions_enabled:false,interest:null,interest_detail:null,share_interest:false,personal_memory:{},specific_question_asked:false,interest_question_state:"unasked",interest_prompt_run_id:null});}}>{l("Desativar e apagar","Switch off and delete")}</button></>:<button disabled={unavailable||!eligible} onClick={()=>void save({...prefs,personalisation_consent:true,memory_questions_enabled:true,interest_question_state:"unasked"})}>{l("Ativar memória personalizada","Enable personalised memory")}</button>}
 {!eligible&&<p className="hint">{l("Disponível apenas a adultos durante o piloto.","Available only to adults during the pilot.")}</p>}</section>
 {!ready&&!error&&!memoryError&&<p role="status">{l("Carregando memória…","Loading memory…")}</p>}{(error||memoryError)&&<p role="alert">{l("Memória indisponível.","Memory unavailable.")}</p>}{notice&&<p role="status">{notice}</p>}</section>;
}
