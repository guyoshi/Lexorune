import {lexoVoiceIds,lexoVoicePage} from "../supabase/functions/native-ai-pilot/lexo-voice-cast";
import {lexoVoiceSamples} from "./lib/lexo-fixed-audio";
import {LexoFixedVoice} from "./LexoFixedVoice";
import {useMemo,useState} from "react";
import {useUi} from "./lib/i18n";
import {lexoEditorialCatalogue} from "./lib/lexo-lines";
import type {EditorialCategory} from "./lib/lexo-lines";
import {RuneCompanion} from "./RuneCompanion";
const labels:Record<EditorialCategory,readonly [string,string]>={humour:["Piadas e humor","Jokes and humour"],encouragement:["Motivação e aventura","Encouragement and adventure"],rest:["Descanso e retorno","Rest and return"],interest:["Interesses","Interests"],practice:["Revisão de expressões","Phrase review"],birthday:["Aniversário","Birthday"],holiday:["Datas comemorativas","Special occasions"],discovery:["Expressões culturais","Cultural expressions"],immersion:["Imersão progressiva","Progressive immersion"],ai:["Modelos exclusivos da IA","AI-only templates"]};
const interests:Record<string,readonly [string,string]>={games:["Jogos","Games"],films:["Cinema","Films"],travel:["Viagens","Travel"],nature:["Natureza","Nature"],food:["Gastronomia","Food"],sport:["Esportes","Sport"],reading:["Leitura","Reading"]};
const normalize=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
export function StudioLexoCatalogue(){
 const {locale}=useUi(),i=locale==="en-GB"?1:0,l=(pt:string,en:string)=>i?en:pt;
 const catalogue=useMemo(lexoEditorialCatalogue,[]);
 const [category,setCategory]=useState<EditorialCategory|"all">("all"),[query,setQuery]=useState(""),[world,setWorld]=useState("all"),[page,setPage]=useState(0),[preview,setPreview]=useState<string|null>(null);
 const filtered=useMemo(()=>catalogue.filter(x=>(category==="all"||x.category===category)&&(world==="all"||world==="global"&&!x.worldId||x.worldId===world)&&normalize([x.id,x.binding,x.pt,x.en,x.target,x.phrase,x.alternatePhrase,...(x.translation??[])].join(" ")).includes(normalize(query.trim()))),[catalogue,category,query,world]);
 const pageSize=20,pages=Math.max(1,Math.ceil(filtered.length/pageSize)),current=Math.min(page,pages-1);
 const selected=catalogue.find(x=>x.id===preview);
 return <section><h3>{l("Catálogo de falas do Lexo","Lexo dialogue catalogue")}</h3>
 <p className="hint">{l("Compare português brasileiro e inglês britânico. Humor deve soar natural em cada idioma; os pares existentes ainda não têm aprovação linguística humana integral. Catálogo de falas ativas e modelos, somente leitura. As falas genéricas foram selecionadas; o aprendizado tem prioridade. Não inclui instruções dinâmicas de cada aula nem dados de alunos.","Compare Brazilian Portuguese and British English. Humour should sound natural in each language; existing pairs have not all been human-reviewed. Read-only catalogue of active dialogue and templates. General dialogue has been curated; learning takes priority. Does not include dynamic lesson instructions or learner data.")}</p>
 <details><summary>{l("Elenco vocal do Lexo","Lexo voice cast")} · 4/6</summary>{(Object.keys(lexoVoiceIds) as (keyof typeof lexoVoiceIds)[]).map(v=><div key={v}><strong>{v}</strong> · <a href={lexoVoicePage(v)!} target="_blank" rel="noreferrer">{l("Modelo escolhido no Fish","Selected Fish model")}</a><p lang={v}>{lexoVoiceSamples[v]} <LexoFixedVoice variant={v} text={lexoVoiceSamples[v]}/></p></div>)}<p className="hint">{l("ES-MX e PT-PT pendentes. Se o take do Fish ainda não existir, a reprodução identifica a voz do navegador. Não gera áudio nem consome créditos ao ouvir.","ES-MX and PT-PT pending. If a Fish take is missing, playback identifies the browser voice. Listening never generates audio or spends credits.")}</p></details>
 <div className="studio-fields"><label>{l("Categoria","Category")}<select value={category} onChange={e=>{setCategory(e.target.value as EditorialCategory|"all");setPage(0);setPreview(null);}}><option value="all">{l("Todas","All")} ({catalogue.length})</option>{(Object.keys(labels) as EditorialCategory[]).map(k=><option key={k} value={k}>{labels[k][i]} ({catalogue.filter(x=>x.category===k).length})</option>)}</select></label>
 <label>{l("Mundo","World")}<select value={world} onChange={e=>{setWorld(e.target.value);setPage(0);setPreview(null);}}><option value="all">{l("Todos","All")}</option><option value="global">{l("Todos os mundos (universais)","All worlds (universal)")}</option><option value="island">{l("Exclusivas do Mundo 1","World 1 only")}</option></select></label>
 <label>{l("Buscar falas, expressão, tema ou ID","Search dialogue, phrase, topic or ID")}<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);setPreview(null);}} placeholder={l("Ex.: bolo, mochila, games","E.g. cake, bag, games")}/></label></div>
 <p role="status">{filtered.length} / {catalogue.length} {l("modelos","templates")} · {l("Página","Page")} {current+1}/{pages}</p>
 {filtered.slice(current*pageSize,(current+1)*pageSize).map(x=><article className="studio-card" key={x.id}><small>{labels[x.category][i]}{x.binding&&" · "+(interests[x.binding]?.[i]??x.binding)}{x.target&&" · "+x.target}</small><small>{x.id} · {x.worldId==="island"?l("Mundo 1 · Arquipélago","World 1 · Archipelago"):l("Todos os mundos","All worlds")}</small>
 {x.phrase&&<p><strong>{x.phrase}{x.alternatePhrase&&" / "+x.alternatePhrase}</strong></p>}
 <div className="studio-fields"><div><strong>PT-BR</strong><p lang="pt-BR">{x.pt}</p></div><div><strong>EN-GB</strong><p lang="en-GB">{x.en}</p></div></div>
 {x.category==="immersion"&&<><small>{l("Exemplos:","Examples:")} {x.phrase} {x.pt} / {x.alternatePhrase} {x.en}</small><p className="hint">{l("Requisito: último reconhecimento correto sem erro até 30 dias. Tradução opcional:","Requirement: latest correct recognition without error within 30 days. Optional translation:")} {x.translation?.join(" / ")}</p></>}
 {x.minimum!==undefined&&<small>{l("Descoberta após","Discovery after")} {x.minimum} {l("sessões concluídas (não é domínio).","completed sessions (not mastery).")}</small>}
 {x.category==="practice"&&<small>{l("{phrase} é substituído pela expressão praticada, não por texto livre da IA.","{phrase} is replaced by the practised expression, not arbitrary AI text.")}</small>}
 <button type="button" className="secondary" aria-expanded={preview===x.id} onClick={()=>setPreview(preview===x.id?null:x.id)}>{l("Ver balão","Preview bubble")}</button>
 {selected?.id===x.id&&<div className="studio-fields"><div><small>PT-BR</small><RuneCompanion say={x.category==="immersion"?x.phrase+" "+x.pt:x.pt}/></div><div><small>EN-GB</small><RuneCompanion say={x.category==="immersion"?x.alternatePhrase+" "+x.en:x.en}/></div></div>}
 </article>)}
 {!filtered.length&&<p>{l("Nenhuma fala encontrada.","No dialogue found.")}</p>}
 <div className="studio-header-actions"><button className="secondary" disabled={current===0} onClick={()=>{setPage(current-1);setPreview(null);}}>{l("Anterior","Previous")}</button><button className="secondary" disabled={current+1>=pages} onClick={()=>{setPage(current+1);setPreview(null);}}>{l("Próxima","Next")}</button></div>
 <p className="hint">{l("Modelos novos entram aqui automaticamente quando adicionados ao catálogo autoral. Alterações editoriais continuam pelo repositório, sem publicação direta pelo painel.","New templates appear here automatically when added to the authored catalogue. Editorial changes remain repository-based; Studio does not publish directly.")}</p></section>;
}
