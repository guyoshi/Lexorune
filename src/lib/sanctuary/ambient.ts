import type {NpcContext} from "../npc/model.ts";
import type {Point,VillageLayout} from "./layout.ts";
import {canStand} from "./layout.ts";
export type AmbientTime=NpcContext["time"];
export type TimeMode="auto"|AmbientTime;
export function timeAtHour(h:number):AmbientTime{return !Number.isFinite(h)||h<0||h>=24?"day":h<6||h>=21?"night":h<12?"morning":h<18?"day":"evening";}
export function localAmbient(mode:TimeMode,date=new Date()):AmbientTime{return mode==="auto"?timeAtHour(date.getHours()):mode;}
export const ambientTint:Record<AmbientTime,string>={morning:"rgba(255,195,99,.09)",day:"transparent",evening:"rgba(157,74,63,.18)",night:"rgba(22,35,90,.38)"};
// Use current Work layout, no changes to house assignments or art. A temporary second actor uses a safe anchor.
export function guestAnchor(l:VillageLayout):Point{const a=l.spawn;for(const [dx,dy] of [[-90,55],[90,55],[-100,0],[100,0],[0,-95],[0,105]]){const p={x:a.x+dx,y:a.y+dy};if(canStand(l,p))return p;}return a;}
export function meetingAnchor(l:VillageLayout):Point{const a=guestAnchor(l);return {x:(a.x+l.spawn.x)/2,y:(a.y+l.spawn.y)/2};}

export type Weather="clear"|"rain";
// Chuva ocasional e determinística: a cada bloco de 20 minutos ~22% de chance; o mesmo bloco dá o mesmo resultado em qualquer aparelho.
export function weatherAt(date=new Date()):Weather{const block=Math.floor(date.getTime()/1200000);let h=2166136261;h=Math.imul(h^block,16777619);h=Math.imul(h^(h>>>15),2246822507);h^=h>>>13;return (h>>>0)%100<22?"rain":"clear";}
// Aparelho fraco ou usuário poupando recursos: sem partículas.
export function liteEffects():boolean{try{if(typeof navigator==="undefined")return true;const n=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean}};if(localStorage.getItem("lexorune:effects")==="off")return true;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return true;if(n.connection?.saveData)return true;if(typeof n.deviceMemory==="number"&&n.deviceMemory<=3)return true;if(typeof n.hardwareConcurrency==="number"&&n.hardwareConcurrency<=3)return true;return false;}catch{return true;}}
