// P03-07 · regras puras da demonstração sem cartão. Sem rede, sem evidência oficial.
import type {EarlyActivity,TargetLocale} from "./study/core";
const variants:readonly TargetLocale[]=["en-GB","en-US","es-ES"];
/** Variante pelo link (?v=). ES-MX congelado até depois da 1.0 (I-084), nunca na demo. */
export function demoVariant(search:string):TargetLocale{const v=new URLSearchParams(search).get("v");return (variants as readonly string[]).includes(v??"")?v as TargetLocale:"en-GB";}
export function isDemoRequest(search:string){return new URLSearchParams(search).has("demo");}
/** Missão curta: só descoberta, escuta, escolha e escrita (sem microfone obrigatório), sempre ensinando antes de avaliar, no máximo 9 passos. */
export function demoActivities(all:readonly EarlyActivity[],max=9):EarlyActivity[]{
 const taught=new Set<string>(),out:EarlyActivity[]=[];
 for(const a of all){
  if(out.length>=max)break;
  if(a.kind==="repeat")continue;
  if(a.kind==="discover"){taught.add(a.chunk.id);out.push(a);continue;}
  if(taught.has(a.chunk.id))out.push(a);
 }
 return out;
}
export const demoStorageKey=(variant:string)=>"lexorune.demo.v1."+variant;
export function readDemoState(variant:string):{cursor:number;correct:number;count:number}{
 try{const v=JSON.parse(localStorage.getItem(demoStorageKey(variant))??"null");if(v&&Number.isInteger(v.cursor)&&Number.isInteger(v.correct)&&Number.isInteger(v.count)&&v.cursor>=0&&v.correct>=0&&v.count>=v.correct)return {cursor:v.cursor,correct:v.correct,count:v.count};}catch{/* limpo */}
 return {cursor:0,correct:0,count:0};
}
/** Resultado concreto e honesto: o que acertou agora, sem afirmar domínio. */
export function demoResultLine(correct:number,count:number,ui:"pt-BR"|"en-GB"){
 return ui==="en-GB"?`You answered ${correct} of ${count} correctly. This is a taste, not proof you know it yet. Create an account to keep it and review it tomorrow.`:`Você acertou ${correct} de ${count}. É uma amostra, não prova de que já domina. Crie a conta para guardar e rever amanhã.`;
}
