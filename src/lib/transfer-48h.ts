// P03-09 · motor puro da revisão de transferência em 48h (I-108). Sem rede, sem gravação, sem UI.
// Regras de Gui: tarefa parecida mas diferente, voz diferente entre as já programadas, termos antigos só se já ensinados
// àquela pessoa/aventura/idioma, nunca cobrar palavra não aprendida, ajuda não vira domínio, modo silencioso adia fala sem erro.
import type {LessonEvent,LessonModality} from "./review.ts";
const hour=3600000;
export const transferWindow={minHours:44,maxHours:96} as const;
export const transferNotice:readonly [string,string]=["Amostra de revisão, não é certificação nem fluência.","Review sample, not a certificate or fluency."];
export type TransferCandidate={item_id:string;lastModality:LessonModality;lastAt:number};
/** Itens ensinados (known), cuja última atividade foi há 44–96 h e que ainda não tiveram transferência. Nunca inclui item fora de `known`. */
export function transferCandidates(known:readonly string[],events:readonly LessonEvent[],done:ReadonlySet<string>,now:Date):TransferCandidate[]{
 const taught=new Set(known),last=new Map<string,TransferCandidate>(),t=now.getTime();
 for(const e of events){const at=Date.parse(e.created_at);if(!taught.has(e.item_id)||!Number.isFinite(at)||at>t)continue;const o=last.get(e.item_id);if(!o||at>o.lastAt)last.set(e.item_id,{item_id:e.item_id,lastModality:e.modality,lastAt:at});}
 return [...last.values()].filter(c=>!done.has(c.item_id)&&t-c.lastAt>=transferWindow.minHours*hour&&t-c.lastAt<=transferWindow.maxHours*hour).sort((a,b)=>a.lastAt-b.lastAt||a.item_id.localeCompare(b.item_id));
}
/** Habilidade diferente da última praticada. Silencioso nunca devolve fala; sem alternativa, não cobra. */
const alternatives:Record<LessonModality,readonly LessonModality[]>={writing:["listening","recognition"],listening:["recognition","writing"],recognition:["writing","listening"],speaking:["listening","recognition","writing"]};
export function transferModality(last:LessonModality,silent:boolean,seed=0):LessonModality{const list=alternatives[last].filter(m=>!(silent&&m==="speaking"));return list[Math.abs(Math.trunc(seed))%list.length];}
/** Cenário diferente do usado na aula. `used` = índices já vistos; devolve outro índice ou null se só há um. */
export function transferScenario(count:number,used:readonly number[],seed=0):number|null{const free=Array.from({length:Math.max(0,count)},(_,i)=>i).filter(i=>!used.includes(i));return free.length?free[Math.abs(Math.trunc(seed))%free.length]:null;}
/** Voz diferente das já usadas com este item, só entre as programadas; null se não houver elenco. Nunca inventa voz. */
export function transferVoice(cast:readonly string[],used:readonly string[],seed=0):string|null{if(!cast.length)return null;const free=cast.filter(v=>!used.includes(v)),pool=free.length?free:cast.filter(v=>v!==used[used.length-1]);return (pool.length?pool:cast)[Math.abs(Math.trunc(seed))%(pool.length?pool.length:cast.length)];}
export type TransferOutcome="independent_first_try"|"correct_with_help"|"error_with_explanation";
export type TransferAttempt={correct:boolean;helped:boolean};
/** Separa acerto independente na 1ª tentativa, acerto com ajuda/retentativa e erro com explicação. Ajuda nunca vira domínio. */
export function classifyTransfer(attempts:readonly TransferAttempt[]):TransferOutcome|null{
 const first=attempts[0];if(!first)return null;
 if(first.correct&&!first.helped)return "independent_first_try";
 if(first.correct||attempts.some(a=>a.correct))return "correct_with_help";
 return "error_with_explanation";
}
export type TransferRecord={item_id:string;outcome:TransferOutcome;at:number;skill:LessonModality};
/** Amostra e proporção honestas: só o acerto independente conta para a proporção; amostra pequena é sinalizada. */
export function transferSample(records:readonly TransferRecord[],minimum=5){
 const total=records.length,independent=records.filter(r=>r.outcome==="independent_first_try").length,helped=records.filter(r=>r.outcome==="correct_with_help").length,errors=total-independent-helped;
 return {total,independent,helped,errors,proportion:total?Math.round(independent/total*100):null,enough:total>=minimum,notice:transferNotice};
}
/** Fala adiada no modo silencioso: nenhuma tarefa de fala é gerada, nem erro nem recibo; retorna os itens para retomada futura. */
export function splitSilent<T extends {skill:LessonModality;item_id:string}>(tasks:readonly T[],silent:boolean){return silent?{run:tasks.filter(t=>t.skill!=="speaking"),deferred:tasks.filter(t=>t.skill==="speaking").map(t=>t.item_id)}:{run:[...tasks],deferred:[] as string[]};}
