// Personal context is user-confirmed, never proficiency evidence or instructions.
export const personalMemoryKeys=["dreams","interests","projects","preferences"] as const;
export type PersonalMemoryKey=typeof personalMemoryKeys[number];
export type PersonalMemory=Partial<Record<PersonalMemoryKey,string>>;
export const personalMemoryFieldLimit=200;
export function adultMemoryEligible(birthDate:string|null|undefined,now=new Date()){if(!birthDate||!/^\d{4}-\d{2}-\d{2}$/.test(birthDate))return false;const d=new Date(now);d.setUTCFullYear(d.getUTCFullYear()-18);return birthDate<=d.toISOString().slice(0,10);}
export function cleanPersonalMemory(raw:unknown):PersonalMemory{
 const out:PersonalMemory={};if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 for(const key of personalMemoryKeys){const v=(raw as Record<string,unknown>)[key];if(typeof v==="string"){const text=Array.from(v.trim().replace(/\s+/gu," ")).slice(0,personalMemoryFieldLimit).join("");if(text)out[key]=text;}}
 return out;
}
// Use only selected facts for a task; default excludes everything unless opted in.
export function compactPersonalMemory(raw:unknown,keys:readonly PersonalMemoryKey[]=personalMemoryKeys,maxBytes=800):PersonalMemory{
 const memory=cleanPersonalMemory(raw),out:PersonalMemory={};
 for(const key of keys){if(!memory[key])continue;const candidate={...out,[key]:memory[key]};if(new TextEncoder().encode(JSON.stringify(candidate)).length<=maxBytes)out[key]=memory[key];}
 return out;
}
