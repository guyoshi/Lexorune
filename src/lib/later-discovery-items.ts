import {villageExpressions,villagePostcard} from "./village-discoveries.ts";
import {forestExpressions,forestPostcard} from "./forest-discoveries.ts";
import type {TargetLocale} from "./study/core.ts";

export const laterDiscoveryIds=["village.extra.01","village.extra.02","village.postcard.01","village.postcard.02","forest.extra.01","forest.extra.02","forest.postcard.01","forest.postcard.02"] as const;
export type LaterId=typeof laterDiscoveryIds[number];
export function laterDiscoveryItems(id:string,locale:string){
 if(locale==="es-MX"||!["en-GB","en-US","es-ES"].includes(locale)||!laterDiscoveryIds.some(x=>x===id))return [];
 const variant=locale as TargetLocale,forest=id.startsWith("forest.");
 const postcard=forest?forestPostcard(id,variant):villagePostcard(id,variant);
 const items=postcard?.words??(forest?forestExpressions(id,variant):villageExpressions(id,variant));
 return items.map((item,i)=>({id:"extra-"+locale.toLowerCase()+"-"+id.replaceAll(".","-")+"-"+(i+1),stageId:id,entry:{phrase:item.text,meaning:item.meaning,note:item.note,context:item.note}}));
}
export function laterDiscoveryCatalogue(locale:string){return laterDiscoveryIds.flatMap(id=>laterDiscoveryItems(id,locale));}
