import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {shortcutsFor,shortcutsForChunk} from "./lib/language-shortcuts";
import {RuneIcon} from "./RuneIcon";
import {createCourseAudioPlayer} from "./lib/course-audio";
import type {AudioState} from "./lib/speech";
type Props={variant:string;onBefore?:()=>void};
function ShortcutList({variant,onBefore,tips,library=false}:Props&{tips:ReturnType<typeof shortcutsFor>;library?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB",player=useRef(createCourseAudioPlayer());
 const [playing,setPlaying]=useState<string|null>(null),[audio,setAudio]=useState<AudioState>("idle");
 useEffect(()=>()=>player.current.stop(),[]);
 if(!tips.length)return null;
 function stop(){player.current.stop();setPlaying(null);setAudio("idle");}
 function listen(t:typeof tips[number]){onBefore?.();if(playing===t.id&&audio==="playing"){stop();return;}setPlaying(t.id);player.current.play(t.audio,variant,setAudio);}
 return <details className={(library?"extra-library ":"")+"language-shortcut"} onToggle={e=>{if(!e.currentTarget.open)stop();}}><summary>{library&&<RuneIcon name="bolt"/>} {library?(en?"Language shortcuts":"Atalhos do idioma"):(en?"Language shortcut":"Atalho do idioma")}</summary>{tips.map(t=><div key={t.id}><div className="shortcut-line"><strong lang={variant}>{t.hear}</strong><button type="button" className="secondary shortcut-listen" aria-label={(en?"Listen":"Ouvir")+": "+t.audio} onClick={()=>listen(t)}><RuneIcon name={playing===t.id&&audio==="playing"?"pause":"sound"}/></button></div><small>{t.tip[en?1:0]}</small></div>)}{audio==="fallback"&&<small role="status">{en?"Audio unavailable.":"Áudio indisponível."}</small>}</details>;
}
export function LessonShortcut({variant,chunk,onBefore,hidePattern=false}:Props&{chunk:string;hidePattern?:boolean}){const tips=shortcutsForChunk(variant,chunk).filter(t=>!hidePattern||t.kind!=="pattern");return <ShortcutList variant={variant} onBefore={onBefore} tips={tips}/>;}
export function ShortcutLibrary({variant,known,onBefore}:Props&{known:ReadonlySet<string>}){return <ShortcutList variant={variant} onBefore={onBefore} tips={shortcutsFor(variant,known)} library/>;}
