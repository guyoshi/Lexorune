// P03-06 · envio dos eventos do funil (I-105). Melhor esforço, silencioso, sem cookie de anúncio, sem cruzar com conta.
import {buildFunnelPayload,funnelOncePerVisitor} from "./funnel-payload";
import type {FunnelEvent,FunnelFields} from "./funnel-payload";
import {appVersion} from "../brand";
const visitorKey="lexorune.funnel.visitor.v1",sentKey="lexorune.funnel.sent.v1",openedKey="lexorune.funnel.opened.v1",sourceKey="lexorune.funnel.source.v1";
const opened=Date.now();
function read(k:string){try{return localStorage.getItem(k);}catch{return null;}}
function write(k:string,v:string){try{localStorage.setItem(k,v);}catch{/* armazenamento indisponível: segue sem registrar */}}
function optedOut(){try{return typeof navigator!=="undefined"&&(navigator.doNotTrack==="1"||(navigator as {globalPrivacyControl?:boolean}).globalPrivacyControl===true);}catch{return false;}}
/** Identificador aleatório do navegador. Não é o id da conta e não é enviado a nenhuma ferramenta de anúncio. */
export function funnelVisitor(){let v=read(visitorKey);if(!v||!/^[0-9a-f-]{36}$/i.test(v)){v=crypto.randomUUID();write(visitorKey,v);}return v;}
/** Guarda a origem (?s=campanha) da primeira visita; só letras minúsculas, dígitos, _ e -. */
export function captureFunnelSource(){try{const s=new URLSearchParams(location.search).get("s");if(s&&/^[a-z0-9][a-z0-9_-]{0,39}$/.test(s)&&!read(sourceKey))write(sourceKey,s);}catch{/* sem origem */}}
export function funnelElapsed(){const t=Number(read(openedKey));return Date.now()-(t>0?t:opened);}
export function markFunnelOpened(){if(!read(openedKey))write(openedKey,String(Date.now()));}
function sentSet():string[]{try{const v=JSON.parse(read(sentKey)??"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"):[];}catch{return [];}}
/** Registra um evento do funil. Nunca lança, nunca bloqueia a interface. `locale` é a variante da aula, nunca texto do aluno. */
export async function recordFunnel(event:FunnelEvent,fields:FunnelFields={}){
 try{
  if(optedOut())return;
  if(funnelOncePerVisitor.includes(event)){const sent=sentSet();if(sent.includes(event))return;write(sentKey,JSON.stringify([...sent,event]));}
  const payload=buildFunnelPayload(event,funnelVisitor(),{source:read(sourceKey)??undefined,version:appVersion,elapsed_ms:event==="first_answer"||event==="mission_completed"?funnelElapsed():undefined,...fields});
  if(!payload)return;
  const {supabase}=await import("./supabase");if(!supabase)return;
  await supabase.rpc("lexorune_funnel_record",{p_event:payload.event,p_visitor:payload.visitor,p_source:payload.source,p_version:payload.version,p_locale:payload.locale,p_elapsed_ms:payload.elapsed_ms});
 }catch{/* telemetria nunca interrompe o estudo */}
}
