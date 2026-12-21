// P03-06 · contrato dos eventos do funil de entrada (I-105). Puro e sem rede, para teste e para o servidor espelhar.
// Só estes campos viajam. Nunca: nome, e-mail, texto livre, voz, id da conta, dado de menor.
export const funnelEvents=["demo_started","first_answer","mission_completed","account_created","review_completed"] as const;
export type FunnelEvent=typeof funnelEvents[number];
export const funnelLocales=["en-GB","en-US","es-ES","es-MX"] as const;
export const funnelAllowedFields=["source","version","locale","elapsed_ms"] as const;
export const funnelForbiddenFields=["name","display_name","email","text","transcript","audio","voice","user_id","birth","age","answer","phone"] as const;
export type FunnelFields={source?:string;version?:string;locale?:string;elapsed_ms?:number};
export type FunnelPayload={event:FunnelEvent;visitor:string;source:string|null;version:string|null;locale:string|null;elapsed_ms:number|null};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const funnelSourcePattern=/^[a-z0-9][a-z0-9_-]{0,39}$/;
export const funnelVersionPattern=/^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
/** Valida e reduz ao contrato; devolve null se o evento ou o visitante forem inválidos. Campos fora da lista são descartados, nunca enviados. */
export function buildFunnelPayload(event:string,visitor:string,fields:Record<string,unknown>={}):FunnelPayload|null{
 if(!(funnelEvents as readonly string[]).includes(event)||!uuid.test(visitor))return null;
 const source=typeof fields.source==="string"&&funnelSourcePattern.test(fields.source)?fields.source:null;
 const version=typeof fields.version==="string"&&funnelVersionPattern.test(fields.version)?fields.version:null;
 const locale=typeof fields.locale==="string"&&(funnelLocales as readonly string[]).includes(fields.locale)?fields.locale:null;
 const raw=fields.elapsed_ms,elapsed_ms=typeof raw==="number"&&Number.isFinite(raw)?Math.min(3_600_000,Math.max(0,Math.round(raw))):null;
 return {event:event as FunnelEvent,visitor,source,version,locale,elapsed_ms};
}
/** Eventos que contam uma vez por visitante (o servidor também garante). */
export const funnelOncePerVisitor:readonly FunnelEvent[]=["demo_started","first_answer","account_created"];
export type FunnelRow={event:FunnelEvent;visitors:number};
/** Funil legível: abertura → primeira resposta → missão concluída → conta criada, com % do passo anterior. */
export function funnelSteps(counts:Partial<Record<FunnelEvent,number>>){
 const order:FunnelEvent[]=["demo_started","first_answer","mission_completed","account_created"];
 return order.map((event,i)=>{const n=counts[event]??0,prev=i===0?null:counts[order[i-1]]??0;return {event,visitors:n,fromPrevious:prev===null?null:prev>0?Math.round(n/prev*100):null};});
}
