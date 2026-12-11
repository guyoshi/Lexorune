// Groq documents request headers as RPD and token headers as TPM, not daily tokens/audio seconds.
export const groqQuotaModels=["whisper-large-v3","whisper-large-v3-turbo","openai/gpt-oss-20b","openai/gpt-oss-safeguard-20b"] as const;
export type GroqQuotaObservation={model:string;observed_at:string;http_status:number;requests_limit:number|null;requests_remaining:number|null;tokens_limit:number|null;tokens_remaining:number|null;requests_reset:string|null;tokens_reset:string|null;retry_after:number|null};
function count(value:string|null,max=2147483647){if(value===null||!/^[0-9]+$/.test(value))return null;const n=Number(value);return Number.isSafeInteger(n)&&n<=max?n:null;}
function reset(value:string|null){return value&&value.length<=64&&/^[0-9a-z. ]+$/i.test(value)?value:null;}
export function groqQuotaObservation(model:string,response:Pick<Response,"headers"|"status">,now=Date.now()):GroqQuotaObservation|null{
 if(!(groqQuotaModels as readonly string[]).includes(model))return null;
 const h=response.headers,requests_limit=count(h.get("x-ratelimit-limit-requests")),requests_remaining=count(h.get("x-ratelimit-remaining-requests")),tokens_limit=count(h.get("x-ratelimit-limit-tokens")),tokens_remaining=count(h.get("x-ratelimit-remaining-tokens"));
 if(response.status!==429&&requests_limit===null&&requests_remaining===null&&tokens_limit===null&&tokens_remaining===null)return null;
 return {model,observed_at:new Date(now).toISOString(),http_status:response.status,requests_limit,requests_remaining,tokens_limit,tokens_remaining,requests_reset:reset(h.get("x-ratelimit-reset-requests")),tokens_reset:reset(h.get("x-ratelimit-reset-tokens")),retry_after:response.status===429?count(h.get("retry-after"),604800):null};
}
export function quotaRetrySeconds(row:Pick<GroqQuotaObservation,"http_status"|"retry_after"|"observed_at">|null,now=Date.now()):number{
 if(!row||row.http_status!==429||row.retry_after===null)return 0;const at=Date.parse(row.observed_at);if(!Number.isFinite(at))return 0;return Math.max(0,Math.ceil((at+row.retry_after*1000-now)/1000));
}
export async function observeGroqQuota(model:string,response:Response,save:(row:GroqQuotaObservation)=>PromiseLike<unknown>){const row=groqQuotaObservation(model,response);if(row)try{await save(row);}catch{/* Observability does not change the existing assessment verdict. */}return row;}
