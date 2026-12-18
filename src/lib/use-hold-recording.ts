import {useEffect,useRef,useState} from "react";
import type {ButtonHTMLAttributes} from "react";
import {useUi} from "./i18n";
import {recordingMode,holdThresholdMs,hintAfterAttempts} from "./recording-preference";
import type {RecordingMode} from "./recording-preference";
export type RecordingButtonProps=ButtonHTMLAttributes<HTMLButtonElement>&{"data-record-mode":RecordingMode;"data-record-engaged":"true"|"false";"data-record-hint"?:string};
// Pointer and keyboard hold, optional tap-toggle, and accessible synthetic activation.
export function useHoldRecording(start:()=>void,stop:()=>void,active:boolean,disabled=false,cancelRecording=stop):RecordingButtonProps{
 const {locale}=useUi(),[mode,setMode]=useState(()=>recordingMode());
 const owner=useRef<number|"key"|"toggle"|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),started=useRef(false),attempts=useRef(0),wasActive=useRef(false),callbacks=useRef({start,stop,cancelRecording});
 const [hint,setHint]=useState(false),[engaged,setEngaged]=useState(false);
 const pointerMode=useRef<RecordingMode|null>(null),clickTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 function clearPointerClick(){if(clickTimer.current!==null)clearTimeout(clickTimer.current);clickTimer.current=null;pointerMode.current=null;}
 function expirePointerClick(){if(clickTimer.current!==null)clearTimeout(clickTimer.current);clickTimer.current=setTimeout(clearPointerClick,800);}
 callbacks.current={start,stop,cancelRecording};
 function clearTimer(){if(timer.current!==null)clearTimeout(timer.current);timer.current=null;}
 function begin(){clearTimer();started.current=true;setEngaged(true);attempts.current=0;setHint(false);callbacks.current.start();}
 function end(cancel=false,shortTap=false){if(owner.current===null)return;clearTimer();owner.current=null;const didStart=started.current;started.current=false;setEngaged(false);if(didStart){if(cancel)callbacks.current.cancelRecording();else callbacks.current.stop();}else if(shortTap&&!cancel){attempts.current++;if(attempts.current>=hintAfterAttempts)setHint(true);}}
 function toggle(){if(disabled)return;if(owner.current!==null||active){if(owner.current!==null)end();else callbacks.current.stop();}else{owner.current="toggle";begin();}}
 function queue(id:number|"key"){owner.current=id;started.current=false;timer.current=setTimeout(()=>{if(owner.current===id)begin();},holdThresholdMs);}
 useEffect(()=>{const cancel=()=>{end(true);};const hide=()=>{if(document.hidden)cancel();};window.addEventListener("blur",cancel);document.addEventListener("visibilitychange",hide);return()=>{window.removeEventListener("blur",cancel);document.removeEventListener("visibilitychange",hide);end(true);clearTimer();clearPointerClick();};},[]);
 // When a recorder stops itself (duration limit/result), release the gesture without discarding the finished recording.
 useEffect(()=>{if(wasActive.current&&!active){clearTimer();owner.current=null;started.current=false;setEngaged(false);}wasActive.current=active;},[active]);
 useEffect(()=>{if(disabled){end(true);setHint(false);}},[disabled]);
 return {"data-record-mode":mode,"data-record-engaged":engaged?"true":"false","data-record-hint":mode==="hold"&&hint?(locale==="en-GB"?"Hold the microphone to record":"Segure o microfone para gravar"):undefined,
 onPointerDown:e=>{if(disabled||!e.isPrimary||e.button!==0)return;e.preventDefault();clearPointerClick();const next=recordingMode(e.pointerType);pointerMode.current=next;setMode(next);if(next==="tap")return;if(owner.current!==null||active)return;try{e.currentTarget.setPointerCapture(e.pointerId);}catch{return;}queue(e.pointerId);},
 onPointerUp:e=>{if(owner.current===e.pointerId)end(false,true);expirePointerClick();},
 onPointerCancel:e=>{if(owner.current===e.pointerId)end(true);expirePointerClick();},
 onLostPointerCapture:e=>{if(owner.current===e.pointerId)end(true);expirePointerClick();},
 onKeyDown:e=>{if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();if(disabled||e.repeat)return;clearPointerClick();const next=recordingMode();setMode(next);if(next==="tap"){toggle();return;}if(owner.current===null&&!active)queue("key");},
 onKeyUp:e=>{if(e.key!==" "&&e.key!=="Enter")return;e.preventDefault();if(owner.current==="key")end(false,true);},
 onBlur:()=>{if(owner.current==="key")end(true);},
 onContextMenu:e=>e.preventDefault(),
 onClick:e=>{e.preventDefault();const pointer=pointerMode.current;clearPointerClick();if(pointer==="hold")return;if(pointer==="tap"||e.detail===0||mode==="tap")toggle();}};
}
