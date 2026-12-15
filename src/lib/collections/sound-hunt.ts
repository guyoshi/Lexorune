import {activityEligibility} from "../adaptive-knowledge.ts";
import type {KnowledgeEvidence} from "../adaptive-knowledge.ts";
import type {CollectionLocale,Game} from "./model.ts";
import {earlyPhases,variantOverrides} from "../worlds/island/content.ts";
export const huntObjects=["water","map","ticket"] as const;
export type HuntObject=typeof huntObjects[number];
export const huntLocales=["en-GB","en-US","es-ES","es-MX"] as const;
const objects=earlyPhases.find(x=>x.id==="island.identify")!.chunks;
export function huntPhrase(id:string,locale:CollectionLocale){
 if(isHunt2(id))return huntPhrase2(id,locale);
 const chunk=objects.find(x=>x.id===id);if(!chunk)throw Error("Missing taught object");
 return variantOverrides[locale]?.[id]??(locale.startsWith("es")?chunk.es:chunk.en);
}
export function shuffled<T>(items:readonly T[],random=Math.random):T[]{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function huntRound(random=Math.random){
 const first=shuffled(huntObjects,random),second=shuffled(huntObjects,random);
 if(second[0]===first[2])[second[0],second[1]]=[second[1],second[0]];
 return [...first,...second].map(answer=>({answer,options:shuffled(huntObjects,random)}));
}
export const soundHuntGames:readonly Game[]=huntLocales.map(locale=>({kind:"games",id:"sound-hunt-"+locale.toLowerCase(),version:1,locale,title:locale.startsWith("es")?"Caza de sonidos":"Sound Hunt",description:["Encontre os objetos que ouvir.","Find the objects you hear."],minutes:2,requiredPhases:["island.identify"],rights:{kind:"original",credit:"Lexorune · jogo e ilustrações originais",reviewedOn:"2026-12-10"},engine:"sound-hunt"}));

/* ---- Caça ao Som, mundo 2 (Vila): objetos de village.objects + cores e tamanhos de village.description ----
   Id = "objeto:cor:tamanho" (cor/tamanho podem ser vazios). Só repertório já ensinado; es-MX congelado (I-084). */
export const huntObjects2=["book","pen","key","bag","phone","wallet","coat","notebook"] as const;
export const huntColors=["red","blue","green","black","brown"] as const;
export const huntSizes=["big","small"] as const;
export const huntLocales2=["en-GB","en-US","es-ES"] as const;
export const huntRequiredPhases2=["island.identify","village.objects","village.description"] as const;
type Obj2=typeof huntObjects2[number];
const en2:Record<Obj2,string>={book:"book",pen:"pen",key:"key",bag:"bag",phone:"phone",wallet:"wallet",coat:"coat",notebook:"notebook"};
const es2:Record<Obj2,[string,"m"|"f"]>={book:["libro","m"],pen:["bolígrafo","m"],key:["llave","f"],bag:["mochila","f"],phone:["móvil","m"],wallet:["cartera","f"],coat:["abrigo","m"],notebook:["cuaderno","m"]};
const pt2:Record<Obj2,[string,"m"|"f"]>={book:["livro","m"],pen:["caneta","f"],key:["chave","f"],bag:["mochila","f"],phone:["celular","m"],wallet:["carteira","f"],coat:["casaco","m"],notebook:["caderno","m"]};
const esColor:Record<string,[string,string]>={red:["rojo","roja"],blue:["azul","azul"],green:["verde","verde"],black:["negro","negra"],brown:["marrón","marrón"]};
const ptColor:Record<string,[string,string]>={red:["vermelho","vermelha"],blue:["azul","azul"],green:["verde","verde"],black:["preto","preta"],brown:["marrom","marrom"]};
const esSize:Record<string,[string,string]>={big:["grande","grande"],small:["pequeño","pequeña"]};
const ptSize:Record<string,[string,string]>={big:["grande","grande"],small:["pequeno","pequena"]};
export const huntKey=(obj:Obj2,color="",size="")=>obj+":"+color+":"+size;
export const isHunt2=(id:string)=>id.includes(":");
export function parseHunt(id:string){const [obj,color,size]=id.split(":");return {obj:obj as Obj2,color:color||"",size:size||""};}
export function huntPhrase2(id:string,locale:CollectionLocale){
 const {obj,color,size}=parseHunt(id);
 if(!locale.startsWith("es")){return "The "+[size,color,en2[obj]].filter(Boolean).join(" ")+".";}
 const [noun,g]=es2[obj],i=g==="m"?0:1,adj=[color&&esColor[color][i],size&&esSize[size][i]].filter(Boolean);
 return (g==="m"?"El ":"La ")+noun+(adj.length?" "+adj.join(" y "):"")+".";
}
export function huntLabel2(id:string){
 const {obj,color,size}=parseHunt(id),[n,g]=pt2[obj],i=g==="m"?0:1;
 const pt=[n,color&&ptColor[color][i],size&&ptSize[size][i]].filter(Boolean).join(" ");
 const en=[size,color,en2[obj]].filter(Boolean).join(" ");
 return [pt[0].toUpperCase()+pt.slice(1),en[0].toUpperCase()+en.slice(1)] as const;
}
export function huntRound2(random=Math.random,pool?:readonly string[]){
 const objects=pool?huntObjects2.filter(x=>pool.includes(x)):huntObjects2;
 const colours=pool?huntColors.filter(x=>pool.includes(x)):huntColors;
 const sizes=pool?huntSizes.filter(x=>pool.includes(x)):huntSizes;
 if(objects.length<4||colours.length<2||sizes.length<2)throw Error("Not enough taught objects, colours or sizes");
 const pick=<T,>(a:readonly T[]):T=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
 const others=<T,>(a:readonly T[],x:T)=>a.filter(y=>y!==x);
 const round:{answer:string;options:string[]}[]=[];
 const chosen=shuffled(objects,random),objs=Array.from({length:8},(_,i)=>chosen[i%chosen.length]);
 const mk=(answer:string,opts:string[])=>({answer,options:shuffled([answer,...[...new Set(opts)].filter(x=>x!==answer).slice(0,3)],random)});
 // 1–2: só objeto
 for(let i=0;i<2;i++){const o=objs[i];round.push(mk(huntKey(o),shuffled(others(objects,o),random).slice(0,3).map(x=>huntKey(x))));}
 // 3–5: cor + objeto (distratores variam cor ou objeto)
 for(let i=0;i<3;i++){const o=objs[2+i],c=pick(colours),c2=pick(others(colours,c)),o2=pick(others(objects,o)),c3=pick(others(colours,c));
  round.push(mk(huntKey(o,c),[huntKey(o,c2),huntKey(o2,c),huntKey(o2,c3)]));}
 // 6–7: tamanho + objeto (grande/pequeno do mesmo objeto e de outro)
 for(let i=0;i<2;i++){const o=objs[5+i],s=pick(sizes),s2=s==="big"?"small":"big",o2=pick(others(objects,o));
  round.push(mk(huntKey(o,"",s),[huntKey(o,"",s2),huntKey(o2,"",s),huntKey(o2,"",s2)]));}
 // 8: tamanho + cor + objeto
 {const o=objs[7],c=pick(colours),c2=pick(others(colours,c)),s=pick(sizes),s2=s==="big"?"small":"big";
  round.push(mk(huntKey(o,c,s),[huntKey(o,c2,s),huntKey(o,c,s2),huntKey(o,c2,s2)]));}
 return round;
}
export const soundHunt2Games:readonly Game[]=huntLocales2.map(locale=>({kind:"games",id:"sound-hunt-2-"+locale.toLowerCase(),version:1,locale,title:locale.startsWith("es")?"Caza de sonidos 2":"Sound Hunt 2",description:["Objetos, cores e tamanhos da Vila.","Objects, colours and sizes from the village."],minutes:3,requiredPhases:[...huntRequiredPhases2],rights:{kind:"original",credit:"Lexorune · jogo e ilustrações originais",reviewedOn:"2026-12-14"},engine:"sound-hunt"}));


// Level 1 runtime pool, derived from scoped item evidence; no new phrase or art is generated.
export const huntPoolItems=[...huntObjects,"book::","key::","phone::","bag::"] as const;
export type HuntPoolItem=typeof huntPoolItems[number];
export function huntPoolKnowledgeId(id:HuntPoolItem){return id.includes(":")?"island-ref-"+id.split(":")[0]:id;}
export function eligibleHuntPool(known:readonly string[],events:readonly {item_id:string;modality:string;result:string;error_kind?:string|null;grammar_error?:string|null;created_at:string}[],locale:string,now=Date.now()){
 const admitted=new Set(known),latest=new Map<string,(typeof events)[number]>();
 for(const e of [...events].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)))if(Number.isFinite(Date.parse(e.created_at))&&Date.parse(e.created_at)<=now&&(e.modality==="recognition"||e.modality==="listening"))latest.set(e.item_id+":"+e.modality,e);
 return huntPoolItems.filter(id=>{if(id==="bag::"&&locale.startsWith("es"))return false;const key=huntPoolKnowledgeId(id);return admitted.has(key)&&["recognition","listening"].some(m=>{const e=latest.get(key+":"+m);return e?.result==="correct"&&!e.error_kind&&!e.grammar_error;});});
}
export const huntPoolRequirements={fixed:[],pools:[{id:"object",minimum:3,items:huntPoolItems.map(id=>({id,minimum:"practised" as const}))}]};
export function huntPoolReady(pool:readonly string[]){const evidence:KnowledgeEvidence=Object.fromEntries(pool.map(id=>[id,"practised"]));return activityEligibility(huntPoolRequirements,evidence).ready;}
export function huntRoundForPool(pool:readonly string[],random=Math.random){
 const eligible=[...new Set(pool.filter(id=>huntPoolItems.includes(id as HuntPoolItem)))];
 if(!huntPoolReady(eligible))throw Error("Not enough taught objects");
 const first=shuffled(eligible,random).slice(0,3),second=shuffled(eligible,random).slice(0,3);
 if(second[0]===first[2])[second[0],second[1]]=[second[1],second[0]];
 return [...first,...second].map(answer=>({answer,options:shuffled([answer,...shuffled(eligible.filter(x=>x!==answer),random).slice(0,2)],random)}));
}
