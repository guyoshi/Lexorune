// A context draft is not a teaching pack or progress authorization.
export const slotIds=["island.greet","island.courtesy","island.name","island.repair","island.state","island.identify","island.have","island.need","island.location","island.help","island.book","island.boss"] as const;
export const contexts=["community","travel","work","study","daily_life","culture"] as const;
export type Context=typeof contexts[number];
export type Slots=Record<typeof slotIds[number],Context>;
export type PackRequest={id:string;adventure_id:string;world_id:"island";curriculum_version:"0.1.0";target_locale:string;template_version:1};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const exact=(x:Record<string,unknown>,keys:readonly string[])=>Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
export function parseSlots(x:unknown):Slots{
 if(!obj(x)||!exact(x,slotIds)||slotIds.some(k=>!contexts.some(v=>v===x[k])))throw Error("slots");
 return Object.fromEntries(slotIds.map(k=>[k,x[k]])) as Slots;
}
export function parseContextDraft(raw:string,req:PackRequest):Slots{
 if(new TextEncoder().encode(raw).length>8000)throw Error("size");
 const v:unknown=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,"").replace(/\s*\x60\x60\x60$/,""));
 if(!obj(v)||!exact(v,["request_id","world_id","curriculum_version","target_locale","template_version","slots"])||v.request_id!==req.id||v.world_id!==req.world_id||v.curriculum_version!==req.curriculum_version||v.target_locale!==req.target_locale||v.template_version!==req.template_version)throw Error("identity");
 return parseSlots(v.slots);
}
export function contextPrompt(req:PackRequest,goal:string,locale:string){
 const en=locale==="en-GB";
 const safeGoal=["travel","work","everyday","study","culture","other"].includes(goal)?goal:"other";
 const template={request_id:req.id,world_id:req.world_id,curriculum_version:req.curriculum_version,target_locale:req.target_locale,template_version:req.template_version,slots:Object.fromEntries(slotIds.map(id=>[id,"community"]))};
 return [en?"Choose a useful context for each of the 12 island phases. Goal: "+safeGoal+". Do not alter the curriculum, add personal details or assess mastery. Return only the JSON, with every slot filled using one allowed value.":"Escolha um contexto útil para cada uma das 12 fases da Ilha. Objetivo: "+safeGoal+". Não altere o currículo, adicione dados pessoais ou avalie domínio. Retorne somente o JSON, com cada campo preenchido por um valor permitido.",contexts.join(", "),JSON.stringify(template,null,2)].join("\n\n");
}
