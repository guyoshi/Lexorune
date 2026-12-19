import type {ReactNode} from "react";
import {AudioWaveform} from "./AudioWaveform";
import {useUi} from "./lib/i18n";
import "./round-audio.css";
const slot=(name:string)=><span className={"record-slot record-slot-"+name} aria-hidden="true"/>;
type Track={levels:readonly number[];progress?:number|null;active?:boolean;button?:ReactNode};
// Both speaking templates use this identical fixed grid; blank controls reserve their slots.
export function AudioPracticeRows({model,own,remove,microphone}:{model:Track;own:Track;remove?:ReactNode;microphone:ReactNode}){
 const {locale}=useUi();
 return <div className="pronunciation-rows" role="group" aria-label={locale==="en-GB"?"Audio controls":"Controles de áudio"}>
 <div className="pronunciation-row pronunciation-row-model">{model.button??slot("model")}<AudioWaveform levels={model.levels} progress={model.progress} active={model.active}/></div>
 <div className="pronunciation-row pronunciation-row-own">{own.button??slot("own")}<AudioWaveform levels={own.levels} progress={own.progress} active={own.active}/>{remove??slot("delete")}{microphone}</div>
 </div>;
}
