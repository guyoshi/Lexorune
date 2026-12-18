import {RoundAudioButton} from "./RoundAudioButton";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
import {taughtChunkExamples,type ChunkExample} from "./lib/chunk-patterns";
import {LessonShortcut} from "./LanguageShortcuts";
import "./chunk-switcher.css";

// Optional teaching illustration, not a graded task or proof of lexical knowledge.
export function ChunkSwitcher({examples,variant,onBefore,nameExample=false}:{examples:readonly ChunkExample[];variant:string;onBefore?:()=>void;nameExample?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB";
 const [selected,setSelected]=useState(0),[audio,setAudio]=useState<AudioState>("idle"),player=useRef(createCourseAudioPlayer());
 useEffect(()=>()=>player.current.stop(),[]);
 const active=examples[selected]??examples[0];
 if(examples.length<2||!active)return null;
 function choose(i:number){player.current.stop();setAudio("idle");setSelected(i);}
 function listen(){onBefore?.();if(audio==="playing"){player.current.stop();setAudio("idle");}else player.current.play(active.fixed+active.variable+active.suffix,variant,setAudio);}
 return <section className="chunk-switcher" aria-label={en?"Reusable chunk":"Bloco reutilizável"}>
 <div className="chunk-switcher-title"><small>{nameExample?(en?"Try changing the name":"Experimente trocar o nome"):(en?"Try changing the highlighted part":"Experimente trocar a parte destacada")}</small><RoundAudioButton kind="play" active={audio==="playing"} onClick={listen} label={audio==="playing"?(en?"Stop audio":"Parar áudio"):(en?"Listen to phrase":"Ouvir frase")}/></div>
 <div className="chunk-switcher-model" aria-live="polite"><strong lang={variant}>{active.fixed}<mark>{active.variable}</mark>{active.suffix}</strong>{!(en&&variant.startsWith("en"))&&<small>{active.gloss}</small>}</div>
 <div className="chunk-switcher-options" role="group" aria-label={en?"Change the highlighted part":"Troque a parte destacada"}>{examples.map((x,i)=><button type="button" className="secondary" key={x.variable} lang={variant} aria-pressed={i===selected} onClick={()=>choose(i)}>{x.variable}</button>)}</div>
 {audio==="fallback"&&<small role="status">{en?"Audio unavailable.":"Áudio indisponível."}</small>}
 </section>;
}

// The discovery routes and Studio use this single entry point. The interactive
// illustration replaces a redundant pattern hint, but not distinct listening tips.
export function LessonChunkExamples({chunk,variant,known,onBefore}:{chunk:string;variant:string;known:ReadonlySet<string>;onBefore?:()=>void}){
 const {locale}=useUi();
 const examples=taughtChunkExamples(chunk,variant,locale,known);
 return <>
  {examples.length>1&&<ChunkSwitcher key={variant+":"+chunk} examples={examples} variant={variant} nameExample={chunk==="my-name"} onBefore={onBefore}/>}
  <LessonShortcut key={variant+":"+chunk} variant={variant} chunk={chunk} hidePattern={examples.length>1} onBefore={onBefore}/>
 </>;
}
