// Restore only an authenticated server-owned event stream, never a client-provided NpcState.
// Pure staging adapter. A rejected stream leaves the current UI state untouched.
import {newNpcState} from "./model.ts";
import type {NpcCatalogue,NpcContext,NpcState} from "./model.ts";
import {commitDialogue} from "./engine.ts";
export type NpcEvent={seq:number;nodeId:string;choiceId:string|null};
export type NpcEventStream={adventureId:string;locale:NpcContext["locale"];catalogueRevision:number;events:readonly NpcEvent[]};
export type ReplayResult={ok:true;state:NpcState}|{ok:false;reason:"scope"|"version"|"invalid-event"|"unavailable"};
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
export function replayNpcEvents(cat:NpcCatalogue,c:NpcContext,raw:unknown):ReplayResult{
 if(!record(raw)||raw.adventureId!==c.adventureId||raw.locale!==c.locale)return {ok:false,reason:"scope"};
 if(raw.catalogueRevision!==cat.revision)return {ok:false,reason:"version"};
 if(!Array.isArray(raw.events)||raw.events.length>cat.nodes.length)return {ok:false,reason:"invalid-event"};
 let state=newNpcState(c.adventureId,c.locale);
 for(const e of raw.events){
  if(!record(e)||e.seq!==state.revision+1||typeof e.nodeId!=="string"||!(e.choiceId===null||typeof e.choiceId==="string")||Object.keys(e).some(k=>!["seq","nodeId","choiceId"].includes(k)))return {ok:false,reason:"invalid-event"};
  const next=commitDialogue(cat,e.nodeId,state,c,{kind:e.choiceId===null?"confirm":"choose",...(e.choiceId===null?{}:{choiceId:e.choiceId}),expectedRevision:state.revision});
  if(next.revision!==state.revision+1)return {ok:false,reason:"unavailable"};
  state=next;
 }
 return {ok:true,state};
}
// An unavailable stream is retained on the server for reconciliation, never reset or silently rewritten.
// Current context can change (revoked rescue/route). This prototype intentionally fails closed in that case.
