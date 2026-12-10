import type {Film,Pair} from "./model.ts";
import type {ExternalSource} from "./cinema-sources.ts";
export const cinemaCategories=[
 {id:"introductions",label:["Cumprimentos e apresentações","Greetings and introductions"]},
 {id:"communication",label:["Comunicação e esclarecimento","Communication and understanding"]},
 {id:"objects",label:["Objetos e localização","Objects and location"]},
 {id:"daily-life",label:["Cotidiano e situações reais","Everyday situations"]},
 {id:"other",label:["Outras histórias","Other stories"]}
] as const satisfies readonly {id:string;label:Pair}[];
export type CinemaCategory=typeof cinemaCategories[number]["id"];
export type CinemaEntry={type:"film";item:Film}|{type:"external";item:ExternalSource};
export function groupCinema(films:readonly Film[],external:readonly ExternalSource[]){
 const entries:CinemaEntry[]=[...films.map(item=>({type:"film" as const,item})),...external.map(item=>({type:"external" as const,item}))];
 return cinemaCategories.map(category=>({...category,entries:entries.filter(e=>(e.item.category??"other")===category.id)})).filter(c=>c.entries.length>0);
}
