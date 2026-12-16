// Closed catalogue of actual spoken game cues. No arbitrary player text.
import type {CollectionLocale} from "./model.ts";
import {huntObjects,huntObjects2,huntColors,huntSizes,huntLocales,huntLocales2,huntKey,huntPhrase} from "./sound-hunt.ts";
import {forestDoorAudioTexts} from "./forest-doors.ts";
import {huntAudioTexts3} from "./sound-hunt-3.ts";
import type {DialogueRole} from "../dialogue-casting.ts";
export const marketRoles:Readonly<Record<string,DialogueRole>>=Object.freeze({
 horse:"man-1",sheep:"woman-1",goose:"man-2",capybara:"woman-2",owl:"woman-3",
 crocodile:"man-3",hedgehog:"man-1",flamingo:"man-2",tortoise:"man-3",raccoon:"man-1",axolotl:"man-2"
});
export const marketOrders1=[["apple","choppedCarrot"],["bread","coldMilk"],["apple","friedEgg"],["bread","choppedCarrot","coldMilk"],["apple","friedEgg","coldMilk"],["choppedCarrot","friedEgg","bread"],["choppedCarrot","friedEgg","coldMilk"],["friedEgg","coldMilk","apple"]];
export const marketOrders2=[["apple","bakedSmall"],["redTomato","boiledEgg"],["bread","greenTomato"],["redTomato","redTomato","bakedBig"],["boiledEgg","mixed","apple"],["bakedSmall","greenTomato","greenTomato"],["mixed","boiledEgg","bakedBig"],["bakedBig","bakedSmall","boiledEgg"],["mixed","bakedSmall","greenTomato"]];
const en:Record<string,string>={apple:"an apple",bread:"some bread",choppedCarrot:"a chopped carrot",friedEgg:"a fried egg",coldMilk:"some cold milk",redTomato:"a red tomato",greenTomato:"a green tomato",bakedBig:"a baked big potato",bakedSmall:"a baked small potato",boiledEgg:"a boiled egg",mixed:"mixed tomato and carrot"};
const es:Record<string,string>={apple:"una manzana",bread:"un poco de pan",choppedCarrot:"una zanahoria cortada",friedEgg:"un huevo frito",coldMilk:"un poco de leche fría",redTomato:"un tomate rojo",greenTomato:"un tomate verde",bakedBig:"una patata grande al horno",bakedSmall:"una patata pequeña al horno",boiledEgg:"un huevo cocido",mixed:"tomate y zanahoria mezclados"};
const enPlural:Record<string,string>={redTomato:"red tomatoes",greenTomato:"green tomatoes"};
const esPlural:Record<string,string>={redTomato:"tomates rojos",greenTomato:"tomates verdes"};
export function marketOrderText(need:readonly string[],locale:CollectionLocale,phase:1|2):string|null{
 if(phase===2&&locale==="es-MX")return null;
 if(!(phase===2?marketOrders2:marketOrders1).some(order=>order.length===need.length&&order.every((n,i)=>n===need[i])))return null;
 const spanish=locale.startsWith("es"),words=spanish?es:en,pl=spanish?esPlural:enPlural;
 const groups=new Map<string,number>();for(const n of need)groups.set(n,(groups.get(n)??0)+1);
 const parts=[...groups].map(([n,count])=>count===2?(spanish?"dos ":"two ")+pl[n]:words[n]);
 const list=parts.length===1?parts[0]:parts.slice(0,-1).join(", ")+(spanish?" y ":" and ")+parts[parts.length-1];
 return spanish?(locale==="es-MX"?"Me da ":"Ponme ")+list+", por favor.":list+", please!";
}
export function marketCue(need:unknown,portrait:unknown,locale:CollectionLocale,phase:1|2){
 if(!Array.isArray(need)||!need.every(x=>typeof x==="string")||typeof portrait!=="string"||!Object.hasOwn(marketRoles,portrait))return null;
 const text=marketOrderText(need,locale,phase);return text?{text,voiceRole:marketRoles[portrait]}:null;
}
export function gameAudioRows(locale:CollectionLocale){
 const rows:{gameId:string;text:string;voiceRole?:DialogueRole}[]=[];
 if(huntLocales.some(l=>l===locale))for(const id of huntObjects)rows.push({gameId:"sound-hunt",text:huntPhrase(id,locale)});
 if(huntLocales2.some(l=>l===locale))for(const obj of huntObjects2)for(const color of ["",...huntColors])for(const size of ["",...huntSizes])rows.push({gameId:"sound-hunt-2",text:huntPhrase(huntKey(obj,color,size),locale)});
 if(locale!=="es-MX"){for(const text of huntAudioTexts3(locale))rows.push({gameId:"sound-hunt-3",text});for(const text of forestDoorAudioTexts(locale))rows.push({gameId:"forest-doors",text});}
 for(const phase of [1,2] as const)for(const need of phase===1?marketOrders1:marketOrders2){
  const text=marketOrderText(need,locale,phase);if(!text)continue;
  for(const voiceRole of new Set(Object.values(marketRoles)))rows.push({gameId:phase===1?"mercado-encantado":"mercado-encantado-phase2",text,voiceRole});
 }
 return rows;
}
