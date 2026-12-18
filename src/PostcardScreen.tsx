import {useState} from "react";
import "./room-experience.css";
import {Tip} from "./Tip";
import {RuneCompanion} from "./RuneCompanion";
import {FilmPlayer} from "./RoomCollection";
import {postcardFilms} from "./lib/collections/postcard-films";
import {useUi} from "./lib/i18n";
import type {ItemProgress} from "./lib/collections/model";

export function PostcardScreen({slot,variant,onClose,onContinue}:{slot:string;variant:string;onClose:()=>void;onContinue:()=>void}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const entry=postcardFilms.find(e=>e.slot===slot&&e.film.locale===variant);
 const [progress,setProgress]=useState<ItemProgress>({seen:true,position:0,completed:false});
 const [quiz,setQuiz]=useState(false),[targetQuestion,setTargetQuestion]=useState(false),[answer,setAnswer]=useState<boolean|null>(null);
 if(!entry)return <section className="practice"><p>{l("Vídeo ainda indisponível nesta variante.","Video unavailable for this variety.")}</p><button onClick={onContinue}>{l("Continuar","Continue")}</button></section>;
 const spanishQuestions:Record<string,[string,string,string]>={
  "island.postcard.01":["¿Qué quiere decir la amiga?","Siéntete como en casa","Vuelve mañana"],"island.postcard.02":["¿Qué guía a los barcos?","La luz del faro","Las nubes"],"village.postcard.01":["¿A quiénes recuerdan muchas calles?","A mujeres","A barcos"],"village.postcard.02":["¿Dónde hay macetas también?","En las paredes","En los coches"],"forest.postcard.01":["¿Qué da sombra?","Un árbol","El lago"],"forest.postcard.02":["¿Qué tapa la cima?","Una nube","Un edificio"],"city.postcard.01":["¿De qué está hecha la tortilla?","De maíz","De arroz"],"city.postcard.02":["¿Cómo llegamos al centro?","En metro","En barco"],"desert.postcard.01":["¿Qué indica el camino?","Una flecha amarilla","Una bandera azul"],"desert.postcard.02":["¿En qué país está el valle?","Chile","España"],"mountains.postcard.01":["¿Qué sostienen los leones?","La taza de la fuente","La muralla"],"mountains.postcard.02":["¿Qué ocupa el centro?","Una plaza","Un lago"],"future.postcard.01":["¿Qué son los ninots?","Figuras de la fiesta","Platos típicos"],"future.postcard.02":["¿Para qué se prepara la ofrenda?","Para recordar a seres queridos","Para marcar el inicio de la primavera"],"ocean.postcard.01":["¿Qué animal busca algas en el mar?","La iguana marina","La tortuga gigante"]};
 const q=targetQuestion?(variant==="es-ES"?spanishQuestions[slot]:[entry.quiz[1],entry.quiz[3],entry.quiz[5]]):[entry.quiz[n],entry.quiz[2+n],entry.quiz[4+n]];
 const voice=variant==="en-GB"?["Alba · University of Edinburgh","https://datashare.ed.ac.uk/handle/10283/3270","https://creativecommons.org/licenses/by/4.0/"]:variant==="en-US"?["LJ Speech · Linda Johnson","https://keithito.com/LJ-Speech-Dataset/","https://creativecommons.org/publicdomain/mark/1.0/"]:["Sharvard · University of Edinburgh","https://datashare.ed.ac.uk/handle/10283/574","https://creativecommons.org/licenses/by/3.0/"];
 return <section className="postcard-screen">
 {!quiz?<><div className="postcard-video-wrap"><FilmPlayer film={entry.film} initial={progress} save={patch=>setProgress(p=>({...p,...patch}))} active onClose={onClose} preferSupport hideBack/>
 <div className="postcard-credit-info"><Tip kind="info" label={l("Fontes e créditos","Sources and credits")}><p>{l("Narração sintética de prévia","Synthetic preview narration")} · <a href={voice[1]} target="_blank" rel="noreferrer">{voice[0]}</a> · <a href={voice[2]} target="_blank" rel="noreferrer">{l("Licença","Licence")}</a></p><p><a href={entry.source} target="_blank" rel="noreferrer">{l("Referência cultural","Cultural reference")}</a></p><ul>{entry.credits.map(([title,author,lic,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a> · {author} · {lic.startsWith("CC BY")?<a href={"https://creativecommons.org/licenses/by/"+lic.split(" ").at(-1)+"/"} target="_blank" rel="noreferrer">{lic}</a>:lic}</li>)}</ul></Tip></div></div>
 <button type="button" onClick={()=>setQuiz(true)}>{l("Continuar","Continue")}</button></>:<section className="practice postcard-quiz"><button type="button" className="text-button" onClick={()=>{setTargetQuestion(x=>!x);setAnswer(null);}}>{targetQuestion?l("Idioma de apoio","Support language"):l("Idioma estudado","Target language")}</button><RuneCompanion say={answer===true?l("Isso mesmo!","That's right!"):answer===false?l("Quase! A resposta é: ","Nearly! The answer is: ")+(q??[entry.quiz[n],entry.quiz[2+n],entry.quiz[4+n]])[1]:q?.[0]??entry.quiz[n]}/><div className="choices" aria-label={l("Alternativas","Answers")}>{(slot.endsWith("01")?[false,true]:[true,false]).map(ok=><button type="button" key={String(ok)} disabled={answer!==null} onClick={()=>setAnswer(ok)}>{(q??[entry.quiz[n],entry.quiz[2+n],entry.quiz[4+n]])[ok?1:2]}</button>)}</div>
 <div className="postcard-quiz-navigation"><button type="button" className="secondary" onClick={()=>{setQuiz(false);setAnswer(null);}}>{l("Rever vídeo","Watch again")}</button>{answer!==null&&<button type="button" onClick={onContinue}>{l("Continuar","Continue")}</button>}</div></section>}
 </section>;
}
