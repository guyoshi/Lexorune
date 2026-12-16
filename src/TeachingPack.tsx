import {PageHeader} from "./PageHeader";
import {bridgeLanguages} from "./lib/language-bridges";
import {playSfxOnce} from "./lib/sfx";
import {useEffect,useRef,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {standardTeachingSlots,packPrompt,parsePackOptions,parseTeachingSlots,parseTeachingResponse,contextLabel} from "./lib/locale-route";
import type {PackOption,TeachingRequest,TeachingSlots} from "./lib/locale-route";
import {RuneCompanion} from "./RuneCompanion";
import {useExchangePreferences} from "./ExchangePreferences";
import {sharedInterest} from "./lib/ai-exchange";
import {AiHandoff} from "./AiHandoff";
import {islandPhases} from "./lib/island-phases";
const fields="id,world_id,target_locale,curriculum_version";
export function ManualTeachingPack({world="island",adventure,preferredAi,knownLanguages=[],onExit,onEnter}:{world?:"island"|"village"|"forest";adventure:Adventure;preferredAi:Profile["preferred_ai"];knownLanguages?:readonly string[];onExit:()=>void;onEnter:()=>void}){
 const {prefs,ready:preferencesReady}=useExchangePreferences(adventure);
 const {t,locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [options,setOptions]=useState<PackOption[]>([]),[req,setReq]=useState<TeachingRequest|null>(null),[raw,setRaw]=useState(""),[preview,setPreview]=useState<TeachingSlots|null>(null),[saved,setSaved]=useState(false),[busy,setBusy]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[show,setShow]=useState(false),[retry,setRetry]=useState(0),[standardMode,setStandardMode]=useState(false),[shareLanguages,setShareLanguages]=useState(false),[shareInterest,setShareInterest]=useState(false);
 const lock=useRef(false);
 const err=l("Não conseguimos preparar o pack. Confira o JSON ou recarregue.","We could not prepare the pack. Check the JSON or reload.");
 useEffect(()=>{let alive=true;const client=supabase;setBusy(true);setError("");void (async()=>{try{if(!client)throw Error();const o=await client.from("curriculum_locale_phases").select("phase_id,display_order,phrase_options").eq("target_locale",adventure.target_locale).eq("world_id",world).eq("route_version","0.1.0");if(o.error)throw o.error;const opts=parsePackOptions(o.data);const p=await client.from("world_teaching_packs").select("slots").eq("adventure_id",adventure.id).eq("world_id",world).eq("target_locale",adventure.target_locale).eq("curriculum_version","0.1.0").maybeSingle();if(p.error)throw p.error;if(!alive)return;setOptions(opts);if(p.data){setPreview(parseTeachingSlots(p.data.slots,opts));setSaved(true);return;}const r=await client.from("world_pack_requests").select(fields).eq("adventure_id",adventure.id).eq("world_id",world).eq("target_locale",adventure.target_locale).eq("curriculum_version","0.1.0").order("created_at",{ascending:false}).order("id",{ascending:false}).limit(1).maybeSingle();if(r.error)throw r.error;if(alive)setReq(r.data as TeachingRequest|null);}catch{if(alive)setError(err);}finally{if(alive)setBusy(false);}})();return()=>{alive=false;};},[adventure.id,adventure.target_locale,retry,world]);
 async function start(){if(!supabase||busy||lock.current||!options.length||saved)return;lock.current=true;setBusy(true);setError("");try{const r=await supabase.from("world_pack_requests").insert({adventure_id:adventure.id,world_id:world}).select(fields).single();if(r.error||!r.data)throw Error();setReq(r.data as TeachingRequest);setStandardMode(false);setPreview(null);setRaw("");}catch{setError(err);}finally{lock.current=false;setBusy(false);}}
 async function standard(){if(!supabase||busy||lock.current||!options.length||saved)return;lock.current=true;setBusy(true);setError("");try{
 const slots=standardTeachingSlots(options,adventure.goal,adventure.id+":"+adventure.target_locale);let request=req;
 if(!request){const r=await supabase.from("world_pack_requests").insert({adventure_id:adventure.id,world_id:world}).select(fields).single();if(r.error||!r.data)throw Error();request=r.data as TeachingRequest;setReq(request);}
 setStandardMode(true);setPreview(slots);setRaw("");setNotice(l("Preparação padrão pronta. Confira e confirme para entrar no mundo.","Standard preparation ready. Review and confirm to enter the world."));
 }catch{setError(err);}finally{lock.current=false;setBusy(false);}}
 function inspect(){if(!req)return;try{setPreview(parseTeachingResponse(raw,req,options));setError("");setNotice(l("Resposta validada. Confira a prévia e confirme.","Reply validated. Review the preview and confirm."));}catch(e){setPreview(null);setNotice("");const code=e instanceof Error?e.message:"";const phase=code.startsWith("invalid teaching slot:")?islandPhases.find(p=>p.id===code.slice("invalid teaching slot:".length)):undefined;setError(code==="json syntax"?l("O texto não é um JSON válido. Peça à IA um único bloco de código JSON, copie pelo botão do bloco e cole novamente.","The text is not valid JSON. Ask your AI for a single JSON code block, copy using the block's button and paste again."):code==="identity"?l("Esta resposta não corresponde à missão atual ou contém campos incorretos. Copie a missão atual e peça uma nova resposta, sem preparar outra missão.","This reply does not match the current mission or has incorrect fields. Copy the current mission and request another reply without creating a new mission."):code==="incomplete pack"?l("Faltam fases ou existem fases extras. Peça à IA o JSON completo com todas as fases da missão.","Some stages are missing or extra. Ask your AI for the complete JSON with every stage in the mission."):phase?l("A fase "+t(phase.title)+" contém uma frase ou contexto fora das opções. Peça à IA que use exatamente as opções da missão ou continue sem IA.","The stage "+t(phase.title)+" contains a phrase or context outside the allowed choices. Ask your AI to use the exact options in the mission or continue without AI."):code==="size"?l("A resposta é grande demais. Peça apenas o bloco JSON da missão.","The reply is too large. Ask for the mission's JSON block only."):err);}}
 async function save(){if(!req||!preview||!supabase||busy||saved||lock.current)return;lock.current=true;setBusy(true);setError("");try{let r=await supabase.from("world_teaching_packs").insert({request_id:req.id,slots:preview}).select("slots").single();if(r.error){r=await supabase.from("world_teaching_packs").select("slots").eq("request_id",req.id).single();}if(r.error||!r.data||JSON.stringify(parseTeachingSlots(r.data.slots,options))!==JSON.stringify(preview))throw Error();setSaved(true);setRaw("");}catch{setError(err);}finally{lock.current=false;setBusy(false);}}
 return <div className="mission"><PageHeader title={world==="forest"?l("Preparar a Floresta","Prepare the Forest"):world==="village"?l("Preparar a Vila","Prepare the Village"):l("Preparar a Ilha","Prepare the Island")} onBack={onExit} disabled={busy} backLabel={t("Voltar à aventura")}/>{!req&&!saved&&<RuneCompanion><p>{l("Podemos começar agora com a preparação padrão. A IA é opcional e só personaliza situações; o conteúdo essencial continua igual.","We can start now with standard preparation. AI is optional and only personalises situations; essential content stays the same.")}</p></RuneCompanion>}
 {!saved&&!standardMode&&<button disabled={busy||!options.length} onClick={()=>void standard()}>{req?l("Continuar sem IA","Continue without AI"):l("Começar agora","Start now")}</button>}{!saved&&(!req||standardMode)&&<button className="secondary" disabled={busy||!options.length} onClick={()=>{if(req){setStandardMode(false);setPreview(null);setNotice("");}else void start();}}>{l("Personalizar com IA","Personalise with AI")}</button>}
 {req&&!saved&&!standardMode&&<>{preferencesReady&&prefs.personalisation_consent&&prefs.interest&&<label className="toggle"><input type="checkbox" checked={shareInterest} onChange={e=>setShareInterest(e.target.checked)}/>{l("Incluir meu interesse nesta missão (opcional)","Include my interest in this mission (optional)")}</label>}{bridgeLanguages(knownLanguages,adventure.target_locale).length>0&&<label className="toggle"><input type="checkbox" checked={shareLanguages} onChange={e=>setShareLanguages(e.target.checked)}/>{l("Incluir outros idiomas e níveis na missão (opcional)","Include other languages and levels in the mission (optional)")}</label>}<AiHandoff lexo={l("Copie a missão, cole na sua IA e traga o resultado de volta. Ela escolhe as situações do mundo.","Copy the mission, paste it into your AI and bring the result back. It picks the situations for your world.")} prompt={packPrompt(req,options,adventure.goal,locale,adventure.self_reported_level,shareLanguages?knownLanguages:[],preferencesReady?sharedInterest({...prefs,share_interest:shareInterest})??undefined:undefined)} preferredAi={preferredAi} raw={raw} onRaw={v=>{setRaw(v);setPreview(null);}} maxBytes={20000} busy={busy} actionLabel={l("Ver prévia","Preview")} onAction={inspect} onError={setError}/><button className="text-button" disabled={busy} onClick={start}>{t("Preparar nova missão")}</button></>}
 {preview&&<><details open={!saved}><summary>{l("Conteúdo selecionado","Selected content")} ({options.length})</summary>{options.map(o=><div key={o.id} className="notice"><strong>{t(islandPhases.find(p=>p.id===o.id)?.title??o.id)}</strong><p>{contextLabel(preview[o.id].context,locale)} · <span lang={adventure.target_locale}>{preview[o.id].phrase}</span></p></div>)}</details>{!saved&&<button disabled={busy} onClick={save}>{l("Confirmar preparação","Confirm preparation")}</button>}</>}
 {saved&&<button onClick={()=>{playSfxOnce("portal","world:"+adventure.id+":"+adventure.target_locale);onEnter();}}>{world==="forest"?l("Entrar na Floresta","Enter the Forest"):world==="village"?l("Entrar na Vila","Enter the Village"):l("Entrar na Ilha","Enter the Island")}</button>}
 {error&&<><p role="alert" className="notice">{error}</p><button className="secondary" disabled={busy} onClick={()=>setRetry(x=>x+1)}>{t("Tentar novamente")}</button></>}{notice&&<p role="status">{notice}</p>}</div>;
}

// Share an in-flight preparation across React strict-mode remounts; the server
// request ID deduplicates provider calls and the existing pack trigger validates all slots.
const automaticInFlight=new Map<string,Promise<void>>();
async function prepareAutomatically(adventure:Adventure,world:"island"|"village"|"forest",owner:boolean){
 const client=supabase;if(!client)throw Error("unavailable");
 const o=await client.from("curriculum_locale_phases").select("phase_id,display_order,phrase_options").eq("target_locale",adventure.target_locale).eq("world_id",world).eq("route_version","0.1.0");if(o.error)throw o.error;
 const options=parsePackOptions(o.data);
 const findPack=()=>client.from("world_teaching_packs").select("slots").eq("adventure_id",adventure.id).eq("world_id",world).eq("target_locale",adventure.target_locale).eq("curriculum_version","0.1.0").maybeSingle();
 const existing=await findPack();if(existing.error)throw existing.error;if(existing.data){parseTeachingSlots(existing.data.slots,options);return;}
 const old=await client.from("world_pack_requests").select(fields).eq("adventure_id",adventure.id).eq("world_id",world).eq("target_locale",adventure.target_locale).eq("curriculum_version","0.1.0").order("created_at",{ascending:false}).order("id",{ascending:false}).limit(1).maybeSingle();
 if(old.error)throw old.error;
 let request=old.data as TeachingRequest|null;
 if(!request){const created=await client.from("world_pack_requests").insert({adventure_id:adventure.id,world_id:world}).select(fields).single();if(created.error||!created.data)throw Error("request");request=created.data as TeachingRequest;}
 let slots=standardTeachingSlots(options,adventure.goal,adventure.id+":"+adventure.target_locale);
 // Only verified owner can call the current native gateway. Ordinary learners
 // get the deterministic personalised fallback until the public AI gate is approved.
 if(owner){try{const session=await client.auth.getSession();if(session.error||!session.data.session?.access_token)throw Error("auth");
 const r=await client.functions.invoke("native-ai-pilot",{body:{action:"prepare_world",requestId:request.id},headers:{Authorization:"Bearer "+session.data.session.access_token,apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim()}});
 if(!r.error)slots=parseTeachingSlots(r.data?.result,options);
 }catch{/* no automatic provider retry; use validated authored fallback */}}
 const saved=await client.from("world_teaching_packs").insert({request_id:request.id,slots}).select("slots").single();
 if(saved.error||!saved.data){const other=await findPack();if(other.error||!other.data)throw saved.error??Error("save");parseTeachingSlots(other.data.slots,options);return;}
 parseTeachingSlots(saved.data.slots,options);
}
export function TeachingPack({world="island",adventure,owner=false,onExit,onEnter}:{world?:"island"|"village"|"forest";adventure:Adventure;owner?:boolean;onExit:()=>void;onEnter:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [error,setError]=useState(false),[retry,setRetry]=useState(0);
 const enter=useRef(onEnter);enter.current=onEnter;
 useEffect(()=>{let alive=true;setError(false);const key=adventure.id+":"+adventure.target_locale+":"+world+":"+owner;
 let work=automaticInFlight.get(key);
 if(!work){work=prepareAutomatically(adventure,world,owner);automaticInFlight.set(key,work);const current=work;void work.finally(()=>{if(automaticInFlight.get(key)===current)automaticInFlight.delete(key);}).catch(()=>{});}
 void work.then(()=>{if(alive){playSfxOnce("portal","world:"+adventure.id+":"+adventure.target_locale);enter.current();}},()=>{if(alive)setError(true);});
 return()=>{alive=false;};
 },[adventure.id,adventure.target_locale,world,owner,retry]);
 return <section className="mission"><PageHeader title={world==="forest"?l("Preparando a Floresta","Preparing the Forest"):world==="village"?l("Preparando a Vila","Preparing the Village"):l("Preparando a Ilha","Preparing the Island")} onBack={onExit}/><RuneCompanion say={error?l("Vamos tentar novamente?","Shall we try again?"):l("Estou preparando sua aventura!","I'm preparing your adventure!")}/>{error?<><p role="alert">{l("Não conseguimos preparar o mundo. Confira sua conexão.","We couldn't prepare the world. Check your connection.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button></>:<progress aria-label={l("Preparando atividades","Preparing activities")}/>}</section>;
}
