import {Tip} from "./Tip";
import {useEffect,useRef,useState} from "react";
import {supabase} from "./lib/supabase";
import cast from "../assets/voices/voice-cast.json";
import {useUi} from "./lib/i18n";
type Voice={id:string;title?:string;status?:string;url?:string;alt?:{id:string;title?:string};alternatives?:Voice[]};
type Role={label:string;profile:string;voices:Record<string,Voice>};
const roles=cast.roles as Record<string,Role>;
const auditions=cast.auditions as Record<string,Record<string,Voice>>;
const variants=["en-GB","en-US","es-ES","es-MX","pt-BR","pt-PT"] as const;
const english:Record<string,string>={rune:"Rune (narrator)","man-1":"Man 1","man-2":"Man 2","man-3":"Man 3","woman-1":"Woman 1","woman-2":"Woman 2","woman-3":"Woman 3","boy-child":"Little boy","girl-child":"Little girl","boy-teen":"Teenage boy","girl-teen":"Teenage girl","old-man":"Older man","old-woman":"Older woman",lexo:"Lexo"};
const profiles:Record<string,string>={rune:"young adult male, calm, warm, clear storyteller","man-1":"adult male, 30–40, warm, friendly","man-2":"adult male, 25–35, energetic","man-3":"mature adult male, 40–55, deep and calm","woman-1":"adult female, 25–35, clear and gentle","woman-2":"adult female, 30–45, confident and professional","woman-3":"mature adult female, 40–55, warm","boy-child":"fictional boy character, 6–9, playful and clear","girl-child":"fictional girl character, 6–9, curious and clear","boy-teen":"fictional teenage boy, 14–17, natural and clear","girl-teen":"fictional teenage girl, 14–17, expressive and clear","old-man":"elderly male, 70+, gentle, slightly raspy","old-woman":"elderly female, 70+, sweet and calm",lexo:"young adult male fox mascot, playful, adventurous, warm"};
const accents:Record<string,string>={"en-GB":"British English","en-US":"American English","es-ES":"Peninsular Spanish with distinción","es-MX":"Mexican Spanish","pt-BR":"Brazilian Portuguese","pt-PT":"European Portuguese"};
const samples:Record<string,string>={"en-GB":"I'd like a glass of water, please. I'll take the last bus to the park.","en-US":"I'd like a glass of water, please. I'll take the last bus to the park.","es-ES":"En casa de Cecilia, puse cinco tazas azules sobre la mesa. ¿Has visto el zumo? La caza no es lo mismo que la casa.","es-MX":"En casa de Cecilia, puse cinco tazas azules sobre la mesa. ¿Has visto el zumo? La caza no es lo mismo que la casa.","pt-BR":"Bom dia! Quero um copo de água, por favor. Vamos ao parque?","pt-PT":"Bom dia! Quero um copo de água, se faz favor. Vamos ao parque?"};
const valid=(s:string)=>/^[a-f0-9]{32}$/i.test(s);
type Choice={id:string;decision:"selected"|"rejected"};
type Decisions=Record<string,Choice>;
type SavedChoice={selected_id:string|null;rejected_ids:string[]};
type SavedChoices=Record<string,SavedChoice>;
const storageKey="lexorune:studio-cast-auditions:v1";
function load():Decisions{try{const x=JSON.parse(localStorage.getItem(storageKey)??"{}");const result:Decisions={};for(const [k,v] of Object.entries(x??{})){const [role,locale]=k.split(":");const a=v as Partial<Choice>|null;if(roles[role]&&(variants as readonly string[]).includes(locale)&&a&&typeof a.id==="string"&&valid(a.id)&&(a.decision==="selected"||a.decision==="rejected"))result[k]={id:a.id,decision:a.decision};}return result;}catch{return {};}}
function download(name:string,value:unknown){const u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
export function StudioVoiceCast({onGenerate}:{onGenerate:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<string>("en-GB"),[role,setRole]=useState("man-1"),[model,setModel]=useState(""),[advanced,setAdvanced]=useState(false),[decisions,setDecisions]=useState<SavedChoices>({}),[savedReady,setSavedReady]=useState(false),[saving,setSaving]=useState(false),[custom,setCustom]=useState<Record<string,string>>({}),[notice,setNotice]=useState("");
 const [playing,setPlaying]=useState(false),[preview,setPreview]=useState<{key:string;url:string}|null>(null),[previewError,setPreviewError]=useState("");
 const audio=useRef<HTMLAudioElement|null>(null),cache=useRef(new Map<string,string>()),active=useRef(true);
 useEffect(()=>{active.current=true;const urls=cache.current;return()=>{active.current=false;for(const url of urls.values())URL.revokeObjectURL(url);urls.clear();};},[]);
 async function listen(id:string){
  if(playing||!supabase)return;
  const key=variant+":"+id;setPlaying(true);setPreviewError("");setPreview(null);
  try{
   let url=cache.current.get(key);
   if(!url){
    const session=await supabase.auth.getSession();if(!session.data.session)throw Error("auth");
    const result=await fetch(import.meta.env.VITE_SUPABASE_URL.replace(/\/$/,"")+"/functions/v1/voice-audition",{method:"POST",headers:{authorization:"Bearer "+session.data.session.access_token,apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},body:JSON.stringify({id,locale:variant})});
    if(!result.ok){const data=await result.json().catch(()=>({}));throw Error(data.error??("HTTP "+result.status));}
    const blob=await result.blob();if(!blob.size||!blob.type.startsWith("audio/"))throw Error("invalid_audio");
    if(!active.current)return;
    url=URL.createObjectURL(blob);cache.current.set(key,url);
   }
   if(active.current)setPreview({key,url});
  }catch(e){if(active.current)setPreviewError(l("Não foi possível gerar a amostra gratuita: ","Could not generate the free preview: ")+(e instanceof Error?e.message:"preview_failed"));}
  finally{if(active.current)setPlaying(false);}
 }
 useEffect(()=>{if(preview&&audio.current)void audio.current.play().catch(()=>{});},[preview]);
 useEffect(()=>{
  let alive=true;
  async function fetchChoices(){
   if(!supabase){setNotice(l("Conexão indisponível.","Connection unavailable."));return;}
   const result=await supabase.from("studio_voice_choices").select("role,locale,selected_id,rejected_ids");
   if(!alive)return;
   if(result.error){setNotice(l("Não foi possível carregar as escolhas oficiais.","Could not load official choices."));return;}
   const next:SavedChoices={};for(const row of result.data??[])next[row.role+":"+row.locale]={selected_id:row.selected_id,rejected_ids:row.rejected_ids??[]};
   setDecisions(next);setSavedReady(true);
  }
  void fetchChoices().catch(()=>{if(alive)setNotice(l("Não foi possível carregar as escolhas oficiais.","Could not load official choices."));});
  return()=>{alive=false;};
 },[]);
 const selected=Object.values(decisions).filter(d=>!!d.selected_id).length;
 async function copySample(){try{await navigator.clipboard.writeText(samples[variant]);setNotice(l("Frase copiada. Cole no campo de texto do Fish.","Sample copied. Paste it into the Fish text field."));}catch{setNotice(l("Selecione e copie a frase manualmente.","Select and copy the sample manually."));}}
 async function copyVoiceLink(url:string){try{await navigator.clipboard.writeText(url);setNotice(l("Link copiado. Abra no Chrome ou Safari.","Link copied. Open it in Chrome or Safari."));}catch{setNotice(url);}}
 async function saveChoice(key:string,next:SavedChoice){
  if(!supabase||!savedReady||saving)return;
  setSaving(true);setNotice("");
  try{
   const [role,locale]=key.split(":");
   const result=await supabase.from("studio_voice_choices").upsert({role,locale,...next},{onConflict:"role,locale"}).select("selected_id,rejected_ids").single();
   if(result.error||!result.data)throw Error("save");
   setDecisions(prev=>({...prev,[key]:{selected_id:result.data.selected_id,rejected_ids:result.data.rejected_ids??[]}}));
   setNotice(l("Escolha oficial salva.","Official choice saved."));
  }catch{setNotice(l("Não foi possível salvar. Tente novamente.","Could not save. Try again."));}
  finally{setSaving(false);}
 }
 function choose(key:string,id:string,decision:Choice["decision"]){
  if(!valid(id))return;id=id.toLowerCase();
  const old=decisions[key]??{selected_id:null,rejected_ids:[]};
  const next=decision==="selected"?{selected_id:id,rejected_ids:old.rejected_ids.filter(v=>v!==id)}:{selected_id:old.selected_id===id?null:old.selected_id,rejected_ids:[...new Set([...old.rejected_ids,id])]};
  void saveChoice(key,next);
 }
 function undo(key:string,id:string){const old=decisions[key];if(old)void saveChoice(key,{selected_id:old.selected_id===id?null:old.selected_id,rejected_ids:old.rejected_ids.filter(v=>v!==id)});}
 return <section className="studio-task-screen studio-cast"><h3>{l("Elenco de vozes","Voice cast")}</h3><Tip kind="info">{selected} {l("vozes aprovadas oficialmente","officially approved voices")}</Tip>
 <div className="studio-filter-grid">
 <label>{l("Variante","Variety")}<select aria-label={l("Variante","Variety")} value={variant} disabled={playing||saving} onChange={e=>{setVariant(e.target.value);setModel("");setAdvanced(false);setPreview(null);setPreviewError("");}}>{variants.map(v=><option key={v} value={v}>{v}{v==="pt-PT"?l(" · futuro"," · future"):""}</option>)}</select></label>
 <label>{l("Personagem","Character")}<select aria-label={l("Personagem","Character")} value={role} disabled={playing||saving} onChange={e=>{setRole(e.target.value);setModel("");setAdvanced(false);setPreview(null);setPreviewError("");}}>{Object.entries(roles).map(([id,r])=><option value={id} key={id}>{locale==="en-GB"?english[id]:r.label}</option>)}</select></label></div>
 <div className="studio-card studio-compact"><strong>{l("Frase padrão para comparar sotaques","Standard accent comparison sample")}</strong><p lang={variant}>{samples[variant]}</p><small>{variant.startsWith("en")?"water · glass · last · park":variant.startsWith("es")?"casa / caza · Cecilia · cinco · tazas · zumo · mesa":l("Ritmo e vogais","Rhythm and vowels")}</small><Tip kind="info">{l("Toque em Ouvir para gerar e reproduzir a frase aqui, sem sair do Lexorune.","Tap Listen to generate and play the sentence here without leaving Lexorune.")}</Tip></div>
 {Object.entries(roles).filter(([id])=>id===role).map(([id,r])=>{const key=id+":"+variant,assigned=r.voices[variant],candidate=auditions[id]?.[variant],decision=decisions[key],list=[decision?.selected_id?{id:decision.selected_id,title:l("Voz aprovada","Approved voice")}:null,assigned?.id?assigned:null,assigned?.alt??null,candidate??null,...(candidate?.alternatives??[]),...(decision?.rejected_ids??[]).map(id=>({id}))].filter((v):v is Voice=>!!v&&!!v.id).filter((v,i,a)=>a.findIndex(x=>x.id===v.id)===i),prompt="Original synthetic voice, "+profiles[id]+", native "+accents[variant]+", natural conversational delivery, no imitation of any real person.";
 const current=list.find(v=>v.id===model)??list.find(v=>v.id===decision?.selected_id)??list.find(v=>!decision?.rejected_ids.includes(v.id))??list[0];const currentStatus=current&&current.id===decision?.selected_id?"selected":current&&decision?.rejected_ids.includes(current.id)?"rejected":null;return <article className="studio-card studio-compact" key={key}><h3>{locale==="en-GB"?english[id]:r.label}</h3><small>{locale==="en-GB"?profiles[id]:r.profile}</small>
 
 {list.length>0&&<label>{l("Voz para testar","Voice to test")}<select aria-label={l("Voz para testar","Voice to test")} value={current?.id??""} disabled={playing||saving} onChange={e=>{setModel(e.target.value);setAdvanced(false);setPreview(null);setPreviewError("");}}>{list.map(v=><option key={v.id} value={v.id}>{v.title??v.id.slice(0,8)} · {v.id===decision?.selected_id?l("Aprovada","Approved"):decision?.rejected_ids.includes(v.id)?l("Rejeitada","Rejected"):v.id===assigned?.id?l("Registrada","Registered"):l("Candidata","Candidate")}</option>)}</select></label>}
 {current&&<><button type="button" disabled={playing} onClick={()=>void listen(current.id)}>{playing?l("Gerando amostra…","Generating sample…"):l("▶ Ouvir voz","▶ Listen to voice")}</button>{preview?.key===variant+":"+current.id&&<audio ref={audio} controls playsInline src={preview.url} style={{width:"100%"}}/>}{previewError&&<p role="alert">{previewError}</p>}<Tip kind="info">{l("Confirme sotaque e licença antes de selecionar.","Check accent and licence before selecting.")}</Tip><div className="studio-task-tabs"><button className="secondary" disabled={!savedReady||saving||playing||currentStatus==="selected"} onClick={()=>choose(key,current.id,"selected")}>{l("Aprovar","Approve")}</button><button className="secondary" disabled={!savedReady||saving||playing||currentStatus==="rejected"} onClick={()=>choose(key,current.id,"rejected")}>{l("Rejeitar","Reject")}</button></div></>}
 <button className="text-button" aria-expanded={advanced} onClick={()=>setAdvanced(v=>!v)}>{l("Outras opções","More options")}</button>{advanced&&<div className="studio-compact">{current?.status&&<small>{current.status}</small>}{current&&<><a className="studio-listen-link" href={current.url??("https://fish.audio/m/"+current.id+"/")} target="_blank" rel="noreferrer">{l("Abrir no Fish (opcional)","Open on Fish (optional)")}</a><button type="button" className="secondary" onClick={()=>void copyVoiceLink(current.url??("https://fish.audio/m/"+current.id+"/"))}>{l("Copiar link da voz","Copy voice link")}</button><button className="secondary" onClick={()=>void copySample()}>{l("Copiar frase de teste","Copy test sentence")}</button></>}
 <h4>{l("Outra voz / criar voz original","Another voice / design original voice")}</h4><p>{prompt}</p><a href="https://fish.audio/app/voice-library/" target="_blank" rel="noreferrer">{l("Buscar ou criar no Fish","Find or design on Fish")}</a><label>{l("ID ou link do modelo Fish","Fish model ID or link")}<input value={custom[key]??""} onChange={e=>setCustom(x=>({...x,[key]:e.target.value}))}/></label><button className="secondary" disabled={!savedReady||saving||playing||!valid((custom[key]??"").trim().match(/(?:^|\/m\/)([a-f0-9]{32})(?:\/|$)/i)?.[1]??"")} onClick={()=>choose(key,(custom[key]??"").trim().match(/(?:^|\/m\/)([a-f0-9]{32})(?:\/|$)/i)?.[1]??"","selected")}>{l("Selecionar após conferir","Select after checking")}</button></div>}
 {current&&currentStatus&&<p role="status">{currentStatus==="selected"?l("Aprovada no elenco oficial","Approved in official cast"):l("Rejeitada","Rejected")} · {current.id.slice(0,8)} <button className="text-button" disabled={saving} onClick={()=>undo(key,current.id)}>{l("Desfazer","Undo")}</button></p>}</article>;})}
 <button disabled={saving||playing} onClick={onGenerate}>{l("Gerar áudios das aulas","Generate lesson audio")}</button><Tip kind="info">{l("As escolhas são salvas na conta; as vozes aprovadas do curso entram no próximo plano de geração. Não há geração automática.","Choices are saved to your account; approved course voices enter the next generation plan. Nothing is generated automatically.")}</Tip>{Object.keys(load()).length>0&&<button className="text-button" onClick={()=>download("lexorune-voice-cast-review.json",{schema:"lexorune-voice-cast-review-v1",decisions:load()})}>{l("Exportar rascunhos antigos (opcional)","Export old drafts (optional)")}</button>}{notice&&<p role="alert">{notice}</p>}</section>;
}
