import type {CollectionLocale,Game} from "./model.ts";
import {earlyPhases,variantOverrides} from "../worlds/island/content.ts";
export const huntObjects=["water","map","ticket"] as const;
export type HuntObject=typeof huntObjects[number];
export const huntLocales=["en-GB","en-US","es-ES","es-MX"] as const;
const objects=earlyPhases.find(x=>x.id==="island.identify")!.chunks;
export function huntPhrase(id:HuntObject,locale:CollectionLocale){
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
