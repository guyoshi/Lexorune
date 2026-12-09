import {createContext,useCallback,useContext,useLayoutEffect,useRef,useState} from "react";
import type {Dispatch,SetStateAction} from "react";
import {BackHistory,backMarker,screenPath} from "./back-history";
import type {BackMark} from "./back-history";

export const BackHistoryContext=createContext<BackHistory|null>(null);
// Reuse only within this document (e.g. remount); never replay old account state after reload.
let documentBackId:string|undefined;
function stateWith(mark:BackMark){
 const current=window.history.state;
 return {...(current&&typeof current==="object"?current:{}),[backMarker]:mark};
}
export function useScreenHistory<T extends string>(initial:()=>T,root:T,transient:readonly T[]=[]):[T,Dispatch<SetStateAction<T>>,BackHistory]{
 const [view,setView]=useState(initial);
 const path=useRef<T[]>(view===root?[root]:[root,view]);
 const transientRef=useRef(transient);transientRef.current=transient;
 const controller=useRef<BackHistory|null>(null);
 if(!controller.current)controller.current=new BackHistory({
  state:()=>window.history.state,
  replace:m=>window.history.replaceState(stateWith(m),"",window.location.href),
  push:m=>window.history.pushState(stateWith(m),"",window.location.href),
  go:n=>window.history.go(n),
  schedule:fn=>{window.setTimeout(fn,0);}
 },()=>path.current.length-1,()=>{
  if(path.current.length<2)return false;
  path.current=path.current.slice(0,-1);setView(path.current[path.current.length-1]);return true;
 });
 const history=controller.current;
 useLayoutEffect(()=>{
  const pop=(e:PopStateEvent)=>history.pop(e.state);
  window.addEventListener("popstate",pop);
  history.attach(documentBackId??=crypto.randomUUID());
  return()=>{window.removeEventListener("popstate",pop);history.detach();};
 },[history]);
 const navigate=useCallback<Dispatch<SetStateAction<T>>>(action=>{
  const current=path.current[path.current.length-1],next=typeof action==="function"?(action as (x:T)=>T)(current):action;
  if(next!==current||next===root){path.current=screenPath(path.current,next,root,transientRef.current);setView(next);history.request();}
 },[root,history]);
 return [view,navigate,history];
}
// Each real nested UI state owns its layer. Priorities favour open overlays
// over rooms, active exercises and page navigation. False means stay/confirm.
export function useBackLayer(depth:number,back:()=>boolean,priority=10){
 const history=useContext(BackHistoryContext),id=useRef(Symbol("back-layer")),latest=useRef(back);
 latest.current=back;
 useLayoutEffect(()=>{if(!history||depth<=0)return;return history.register(id.current,depth,priority,()=>latest.current());},[history,depth,priority]);
}
