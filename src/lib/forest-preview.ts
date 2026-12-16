import {forestStudyPhases} from "./forest-study.ts";
import type {TargetLocale} from "./study/core.ts";
// World 3 map layout: one node per released route phase, spaced along a winding trail. Never an authority for progression.
export type ForestNode={id:string;name:readonly [string,string];xy:readonly [number,number]};
export function forestRoute(locale:TargetLocale):ForestNode[]{
 const phases=forestStudyPhases(locale),n=phases.length;
 return phases.map((p,i)=>({id:p.id,name:[p.title.pt,p.title.en] as const,xy:[n>1?Math.round(8+i*(84/(n-1))):50,i%2===0?66:44] as const}));
}
// Optional spaces sit above the trail, next to their parent phase.
export function forestSpacePosition(parent:string,locale:TargetLocale,slot:number):readonly [number,number]{
 const node=forestRoute(locale).find(p=>p.id===parent);
 return [Math.min(94,Math.max(6,(node?.xy[0]??50)+(slot%2?6:-6))),slot%2?22:30];
}
