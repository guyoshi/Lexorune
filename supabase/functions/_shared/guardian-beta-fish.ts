// Creator-only experimental comparison; never select a paid or alternate model.
export const fishFreeModel="fish-audio/transcribe-2-pro:free" as const;
export const fishFreeUntil=Date.UTC(2027,0,1);
export function fishTrialAllowed(now=Date.now()){return now<fishFreeUntil;}
export function fishCatalogIsFree(raw:unknown):boolean{
 if(!raw||typeof raw!=="object")return false;const rows=(raw as {data?:unknown}).data;if(!Array.isArray(rows))return false;
 const m=rows.find(x=>x&&x.id===fishFreeModel),p=m?.pricing;if(!p||typeof p!=="object"||Array.isArray(p))return false;
 const zero=(v:unknown)=>typeof v==="number"&&v===0||typeof v==="string"&&/^0(?:\.0+)?(?:e[+-]?\d+)?$/i.test(v);
 return zero(p.prompt)&&zero(p.completion)&&Object.values(p).every(v=>v===null||zero(v));
}
export function fishReportedCost(raw:unknown):number|null{
 const n=raw&&typeof raw==="object"?(raw as {cost?:unknown}).cost:null;
 return typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=100?n:null;
}
export function fishRequest(wav:Uint8Array,locale:string,automatic:boolean){
 let binary="";for(let i=0;i<wav.length;i+=8192)binary+=String.fromCharCode(...wav.subarray(i,i+8192));
 return {model:fishFreeModel,input_audio:{data:btoa(binary),format:"wav"},...(automatic?{}:{language:locale.startsWith("es")?"es":"en"})};
}

// Fixed error categories, never echo upstream messages (may include private data).
export function fishHttpFailure(status:number):string{
 return status===401?"fish_auth":status===402?"fish_credit_limit":status===403?"fish_access_denied":status===429?"fish_rate_limit":status===400||status===422?"fish_invalid_request":status===404?"fish_no_endpoint":status>=500&&status<=599?"fish_upstream":"fish_http_error";
}
