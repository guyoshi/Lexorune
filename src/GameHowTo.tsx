import {useState} from "react";
import {useUi} from "./lib/i18n";
import {howToSlides} from "./lib/collections/game-howto";
import {markHowToSeenAccount as markHowToSeen} from "./lib/collections/game-howto-account";
import {Icon} from "./Icon";
import "./game-howto.css";
export function GameHowTo({engine,onDone}:{engine:string;onDone:()=>void}){
 const {locale}=useUi(),ui=locale==="en-GB"?1:0,l=(pt:string,en:string)=>ui?en:pt;
 const slides=howToSlides[engine]??[],[i,setI]=useState(0),s=slides[i];
 const finish=()=>{markHowToSeen(engine);onDone();};
 if(!s){finish();return null;}
 return <section className="game-howto" aria-label={l("Como jogar","How to play")}>
 <span className="game-howto-art" aria-hidden="true"><Icon name={s.art} size={64}/></span>
 <h3>{s.title[ui]}</h3><p>{s.text[ui]}</p>
 <div className="game-howto-nav"><button type="button" className="secondary" disabled={!i} onClick={()=>setI(i-1)}>{l("Voltar","Back")}</button><small>{i+1}/{slides.length}</small><button type="button" onClick={()=>i+1<slides.length?setI(i+1):finish()}>{i+1<slides.length?l("Continuar","Continue"):l("Jogar","Play")}</button></div>
 <button type="button" className="game-howto-skip secondary" onClick={finish}>{l("Pular","Skip")}</button>
 </section>;
}
