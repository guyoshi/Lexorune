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
