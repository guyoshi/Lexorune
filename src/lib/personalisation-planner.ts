// Pure planning contract. No provider, storage, billing or automatic job execution.
// Quotas must be supplied by an approved plan; this file never invents public limits.
export type Spend={explicit:number;automatic:number;global:number};
export type Budget={total:number;automaticCap:number;explicitReserve:number;globalCap:number};
export type UsageMode="explicit"|"automatic";
const integer=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function canReserveUsage(b:Budget,s:Spend,mode:UsageMode,cost:number):boolean{
 if(![b.total,b.automaticCap,b.explicitReserve,b.globalCap,s.explicit,s.automatic,s.global,cost].every(integer)||cost===0||b.explicitReserve>b.total||b.automaticCap>b.total-b.explicitReserve||s.explicit+s.automatic>b.total||s.global<s.explicit+s.automatic)return false;
 if(s.global+cost>b.globalCap||s.explicit+s.automatic+cost>b.total)return false;
 return mode==="explicit"||s.automatic+cost<=b.automaticCap&&s.explicit+s.automatic+cost<=b.total-Math.max(0,b.explicitReserve-s.explicit);
}
export type PersonalSlot={id:string;version:number;fieldId:string;locale:string;priority:number;needsGeneration:boolean;consumer:string};
export type SlotCache={slotId:string;slotVersion:number;locale:string;fieldId:string;factRevision:number;state:"ready"|"pending"|"failed"};
export type SlotInput={fieldId:string;factRevision:number;consent:boolean;hasValue:boolean};
export function planPersonalSlots(slots:readonly PersonalSlot[],cache:readonly SlotCache[],input:SlotInput,automaticAvailable:boolean){
 if(!input.consent||!input.hasValue||!Number.isSafeInteger(input.factRevision)||input.factRevision<1)return {local:[],generate:[],deferred:[],invalidate:cache.filter(c=>c.fieldId===input.fieldId)};
 const relevant=slots.filter(s=>s.fieldId===input.fieldId&&s.consumer.trim()&&s.version>0);
 const matches=(s:PersonalSlot,c:SlotCache)=>c.slotId===s.id&&c.slotVersion===s.version&&c.locale===s.locale&&c.fieldId===s.fieldId&&c.factRevision===input.factRevision;
 const unique=[...new Map(relevant.map(s=>[JSON.stringify([s.id,s.version,s.locale,s.fieldId]),s])).values()];
 const missing=unique.filter(s=>!cache.some(c=>matches(s,c)&&(c.state==="ready"||c.state==="pending"))).sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
 return {local:missing.filter(s=>!s.needsGeneration),generate:automaticAvailable?missing.filter(s=>s.needsGeneration):[],deferred:automaticAvailable?[]:missing.filter(s=>s.needsGeneration),invalidate:cache.filter(c=>c.fieldId===input.fieldId&&!unique.some(s=>matches(s,c)))};
}
// Moderation follows parent call and is not classified in isolation.
export function classifyAiPurpose(purpose:string):UsageMode|null{
 if(["prepare_world","daily_greeting","memory_question","personalisation_slots"].includes(purpose))return "automatic";
 if(["chat","transcription","lesson_help","oral_feedback","phrase_feedback","question","real_life","create","chat_audio"].includes(purpose))return "explicit";
 return null;
}
