import {useEffect,useRef,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {PageHeader} from "./PageHeader";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {supabase} from "./lib/supabase";
import {parseRoute} from "./lib/locale-route";
import {capsuleWorlds,capsuleSlotLabel,readCapsules,deleteCapsule,capsuleOpen} from "./lib/time-capsules";
import type {CapsuleRecord,CapsuleLevel} from "./lib/time-capsules";
import "./time-capsules.css";
// Fim de cada nível: a cápsula gravada até ali abre quando o último mundo do nível é concluído (decisão de Gui, 15/12/2026).
export const levelExit:Record<CapsuleLevel,string>={A1:"desert.a1check",A2:"kingdom.a2check",B1:"harbour.b1check",B2:"observatory.b2check"};
export function verifiedLevels(exits:readonly string[]):CapsuleLevel[]{return (Object.keys(levelExit) as CapsuleLevel[]).filter(k=>exits.includes(levelExit[k]));}
function exitWorld(level:CapsuleLevel,en:boolean){const w=capsuleWorlds.find(x=>x[1]===levelExit[level]);return w?(en?w[4]:w[3]):"";}
export function TimeCapsules({adventure,onBack}:{adventure:Adventure;profile?:Profile;onBack:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,gb:string)=>en?gb:pt;
 const [rows,setRows]=useState<CapsuleRecord[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[exits,setExits]=useState<string[]>([]),[stage,setStage]=useState<"closed"|"opening"|"open">("closed"),[playing,setPlaying]=useState(-1);
 const scope=adventure.user_id+":"+adventure.id+":"+adventure.target_locale,scopeRef=useRef(scope);scopeRef.current=scope;
 const verified=verifiedLevels(exits),label=(id:string)=>capsuleSlotLabel(id,en);
 async function reload(){setLoading(true);try{const data=await readCapsules(adventure);if(scopeRef.current===scope)setRows(data);}catch{if(scopeRef.current===scope)setError(l("Não conseguimos acessar as gravações deste dispositivo.","Could not access recordings on this device."));}finally{if(scopeRef.current===scope)setLoading(false);}}
 useEffect(()=>{let alive=true;setExits([]);setRows([]);setStage("closed");setPlaying(-1);setError("");void reload();if(supabase)void supabase.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}).then(r=>{if(alive&&!r.error)try{setExits(parseRoute(r.data).filter(p=>p.state==="approved").map(p=>p.id));}catch{}});return()=>{alive=false;};},[scope]);
 const openable=rows.filter(r=>capsuleOpen(r,verified)),sealed=rows.filter(r=>!capsuleOpen(r,verified));
 function openAll(){setStage("opening");window.setTimeout(()=>{if(scopeRef.current===scope)setStage("open");},1500);}
 async function remove(row:CapsuleRecord){if(!window.confirm(l("Excluir esta gravação deste dispositivo?","Delete this recording from this device?")))return;try{await deleteCapsule(adventure,row.slot);await reload();}catch{setError(l("Não conseguimos excluir a gravação.","Could not delete the recording."));}}
 function exportRecording(row:CapsuleRecord){const url=URL.createObjectURL(row.blob),a=document.createElement("a");a.href=url;a.download="lexorune-"+row.slot+"."+(row.blob.type.includes("mp4")?"m4a":row.blob.type.includes("ogg")?"ogg":"webm");a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
 return <section className="practice time-capsules"><PageHeader title={l("Cápsulas do tempo","Time capsules")} onBack={onBack}/>
 {error&&<p role="alert">{error}</p>}
 {loading?<p role="status">{l("Carregando…","Loading…")}</p>:rows.length===0?<div className="capsule-empty"><div className="capsule-envelope"><RuneIcon name="lock"/><h3>{l("Nenhuma cápsula ainda","No capsules yet")}</h3></div><p>{l("Você grava sua voz durante a aventura. Elas aparecem aqui.","You record your voice along the adventure. They appear here.")}</p><Tip>{l("O convite para gravar aparece no início da Ilha e no fim de cada mundo. É opcional, fica só neste aparelho, sem IA, envio ou avaliação.","The invitation to record appears at the start of the Island and at the end of each world. It is optional, stays on this device only, with no AI, upload or assessment.")}</Tip></div>
 :<>
 {openable.length>0&&stage!=="open"&&<div className={"capsule-opener "+(stage==="opening"?"opening":"")}><div className="capsule-seal" aria-hidden="true"><i className="flap"/><span className="body"/><b>✦</b></div><p>{l("Suas cápsulas estão prontas para abrir!","Your capsules are ready to open!")}</p><button type="button" disabled={stage==="opening"} onClick={openAll}>{stage==="opening"?l("Abrindo…","Opening…"):l("Abrir cápsulas","Open capsules")}</button></div>}
 {stage==="open"&&<div className="capsule-compare"><h3>{l("Sua voz ao longo da aventura","Your voice along the journey")}</h3><ol>{openable.map((r,i)=><li key={r.key} className={playing===i?"now":""}><div><strong>{label(r.slot)}</strong><small>{new Date(r.createdAt).toLocaleDateString(locale)} · {Math.round(r.durationMs/1000)}s</small></div><CapsulePlayer row={r} autoPlay={playing===i} onEnded={()=>setPlaying(p=>p+1<openable.length?p+1:-1)} onPlay={()=>setPlaying(i)}/></li>)}</ol><button type="button" onClick={()=>setPlaying(0)}><RuneIcon name="play"/> {l("Ouvir em sequência","Play in order")}</button></div>}
 {sealed.length>0&&<div className="capsule-grid">{sealed.map(r=><article key={r.key} className="capsule-envelope"><RuneIcon name="lock"/><h3>{label(r.slot)}</h3><small>{new Date(r.createdAt).toLocaleDateString(locale)}</small><p>{l("Abre ao fim do ","Opens at the end of ")}{r.level}{exitWorld(r.level,en)?" · "+exitWorld(r.level,en):""}</p></article>)}</div>}
 <details className="capsule-privacy"><summary>{l("Privacidade","Privacy")}</summary>{rows.map(r=><div key={r.key}><strong>{label(r.slot)}</strong><button type="button" className="secondary" onClick={()=>exportRecording(r)}>{l("Exportar","Export")}</button><button type="button" className="text-button" onClick={()=>void remove(r)}>{l("Excluir","Delete")}</button></div>)}<Tip>{l("Exportar permite ouvir o áudio antes de abrir a cápsula. Para uma comparação espontânea, evite ouvir antes de gravar a próxima.","Exporting lets you hear the audio before the capsule opens. For a spontaneous comparison, avoid listening before recording the next one.")}</Tip></details></>}</section>;
}
function CapsulePlayer({row,autoPlay,onEnded,onPlay}:{row:CapsuleRecord;autoPlay:boolean;onEnded:()=>void;onPlay:()=>void}){const [url,setUrl]=useState(""),ref=useRef<HTMLAudioElement>(null);useEffect(()=>{const u=URL.createObjectURL(row.blob);setUrl(u);return()=>URL.revokeObjectURL(u);},[row.blob]);useEffect(()=>{const a=ref.current;if(a&&autoPlay&&a.paused)void a.play().catch(()=>{});},[autoPlay,url]);return url?<audio ref={ref} controls src={url} onPlay={onPlay} onEnded={onEnded}/>:null;}
