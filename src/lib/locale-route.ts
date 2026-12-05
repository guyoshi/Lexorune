export type RouteState="preparing"|"locked"|"available"|"approved";
export type RoutePhase={id:string;order:number;groups:string[][];state:RouteState};
export type PackOption={id:string;order:number;phrases:string[]};
export type TeachingSlot={context:string;phrase:string};
export type TeachingSlots=Record<string,TeachingSlot>;
export const contexts=["community","travel","work","study","daily_life","culture"] as const;
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const exact=(x:Record<string,unknown>,keys:string[])=>Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const isId=(x:unknown):x is string=>typeof x==="string"&&/^[a-z][a-z0-9._-]{1,100}$/.test(x);
export function parseRoute(value:unknown):RoutePhase[] {
 if(!Array.isArray(value)||!value.length||value.length>150)throw Error("route");
 const rows:RoutePhase[]=value.map(row=>{
  if(!object(row)||!isId(row.phase_id)||!Number.isInteger(row.display_order)||Number(row.display_order)<1||!["preparing","locked","available","approved"].includes(String(row.state))||!Array.isArray(row.requirement_groups))throw Error("route row");
  const groups=row.requirement_groups.map(g=>{if(!Array.isArray(g)||!g.length||!g.every(isId)||new Set(g).size!==g.length)throw Error("group");return g as string[];});
  return {id:row.phase_id,order:Number(row.display_order),state:row.state as RouteState,groups};
 }).sort((a,b)=>a.order-b.order);
 if(new Set(rows.map(r=>r.id)).size!==rows.length||new Set(rows.map(r=>r.order)).size!==rows.length)throw Error("duplicate");
 for(const r of rows)for(const g of r.groups)for(const pre of g)if(!rows.some(x=>x.id===pre&&x.order<r.order))throw Error("invalid graph");
 return rows;
}
export function localRouteWindow(route:RoutePhase[],focus?:string){
 const open=(p:RoutePhase)=>p.state==="approved"||p.state==="available";
 const current=route.find(p=>p.id===focus&&open(p))??route.find(p=>p.state==="available")??route.filter(p=>p.state==="approved").at(-1)??route[0];
 if(!current)return {current:undefined,previous:[],next:[]};
 const approved=new Set(route.filter(p=>p.state==="approved").map(p=>p.id));
 const previous=route.filter(p=>approved.has(p.id)&&p.order<current.order).slice(-1);
 const next=route.filter(p=>p.id!==current.id&&!approved.has(p.id)&&p.groups.some(g=>g.includes(current.id))&&p.groups.every(g=>g.some(id=>id===current.id||approved.has(id))));
 return {current,previous,next};
}
export function parsePackOptions(value:unknown):PackOption[]{
 if(!Array.isArray(value)||!value.length||value.length>150)throw Error("options");
 const rows=value.map(r=>{if(!object(r)||!isId(r.phase_id)||!Number.isInteger(r.display_order)||!Array.isArray(r.phrase_options)||!r.phrase_options.length||r.phrase_options.some(x=>typeof x!=="string"||!x.trim()))throw Error("option");return {id:r.phase_id,order:Number(r.display_order),phrases:r.phrase_options as string[]};}).sort((a,b)=>a.order-b.order);
 if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error("duplicates");return rows;
}
export function parseTeachingSlots(value:unknown,options:PackOption[]):TeachingSlots{
 if(!object(value)||!exact(value,options.map(o=>o.id)))throw Error("incomplete pack");
 const output:TeachingSlots=Object.create(null);
 for(const o of options){const s=value[o.id];if(!object(s)||!exact(s,["context","phrase"])||typeof s.context!=="string"||!contexts.some(x=>x===s.context)||typeof s.phrase!=="string"||!o.phrases.includes(s.phrase))throw Error("invalid teaching slot");output[o.id]={context:s.context,phrase:s.phrase};}
 return output;
}
export type TeachingRequest={id:string;target_locale:string;curriculum_version:string;world_id:string};
export function packPrompt(req:TeachingRequest,options:PackOption[],goal:string,ui:string){
 const safeGoal=["travel","work","everyday","study","culture","other"].includes(goal)?goal:"other";
 const template={request_id:req.id,world_id:req.world_id,target_locale:req.target_locale,curriculum_version:req.curriculum_version,pack_version:2,slots:Object.fromEntries(options.map(o=>[o.id,{context:"community",phrase:o.phrases[0]}]))};
 return [ui==="en-GB"?"Prepare the entire world. Choose a relevant context and one approved phrase for EVERY phase; goal: "+safeGoal+". Use only the options below, no personal data, no additional fields or assessments. Return JSON only.":"Prepare o mundo inteiro. Escolha um contexto relevante e uma frase aprovada para CADA fase; objetivo: "+safeGoal+". Use apenas as opções abaixo, sem dados pessoais, campos extras ou avaliações. Retorne somente JSON.",contexts.join(", "),JSON.stringify(Object.fromEntries(options.map(o=>[o.id,o.phrases])),null,2),JSON.stringify(template,null,2)].join("\n\n");
}
export function parseTeachingResponse(raw:string,req:TeachingRequest,options:PackOption[]):TeachingSlots{
 if(new TextEncoder().encode(raw).length>20000)throw Error("size");
 const v:unknown=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,"").replace(/\s*\x60\x60\x60$/,""));
 if(!object(v)||!exact(v,["request_id","world_id","target_locale","curriculum_version","pack_version","slots"])||v.request_id!==req.id||v.world_id!==req.world_id||v.target_locale!==req.target_locale||v.curriculum_version!==req.curriculum_version||v.pack_version!==2)throw Error("identity");
 return parseTeachingSlots(v.slots,options);
}
export function contextLabel(context:string,ui:string){const labels:Record<string,[string,string]>={community:["Comunidade","Community"],travel:["Viagem","Travel"],work:["Trabalho","Work"],study:["Estudo","Study"],daily_life:["Dia a dia","Daily life"],culture:["Cultura","Culture"]};const pair=labels[context];return pair?pair[ui==="en-GB"?1:0]:context;}
