import {useEffect,useRef} from "react";
import type {ButtonHTMLAttributes} from "react";

// One gesture owns the microphone. Release also handles touch cancellation,
// focus loss, and keyboard use. A synthetic accessible click has toggle fallback.
export function useHoldRecording(start:()=>void,stop:()=>void,active:boolean,disabled=false):ButtonHTMLAttributes<HTMLButtonElement>{
 const owner=useRef<number|"key"|null>(null),callbacks=useRef({start,stop});
 callbacks.current={start,stop};
 function end(){if(owner.current===null)return;owner.current=null;callbacks.current.stop();}
 useEffect(()=>{const cancel=()=>{end();};const hide=()=>{if(document.hidden)cancel();};window.addEventListener("blur",cancel);document.addEventListener("visibilitychange",hide);return()=>{window.removeEventListener("blur",cancel);document.removeEventListener("visibilitychange",hide);};},[]);
 useEffect(()=>{if(disabled)end();},[disabled]);
 return {onPointerDown:e=>{if(disabled||owner.current!==null||!e.isPrimary||e.button!==0)return;e.preventDefault();owner.current=e.pointerId;try{e.currentTarget.setPointerCapture(e.pointerId);}catch{owner.current=null;return;}callbacks.current.start();},onPointerUp:e=>{if(owner.current===e.pointerId)end();},onPointerCancel:e=>{if(owner.current===e.pointerId)end();},onLostPointerCapture:e=>{if(owner.current===e.pointerId)end();},onKeyDown:e=>{if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();if(!disabled&&!e.repeat&&owner.current===null){owner.current="key";callbacks.current.start();}},onKeyUp:e=>{if(owner.current==="key"&&(e.key===" "||e.key==="Enter")){e.preventDefault();end();}},onBlur:()=>{if(owner.current==="key")end();},onContextMenu:e=>e.preventDefault(),onClick:e=>{e.preventDefault();if(e.detail===0&&owner.current===null&&!disabled){if(active)callbacks.current.stop();else callbacks.current.start();}}};
}
