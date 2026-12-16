import {useState} from "react";
import {FilmPlayer} from "./RoomCollection";
import {postcardFilms} from "./lib/collections/postcard-films";
import {useUi} from "./lib/i18n";
import type {ItemProgress} from "./lib/collections/model";

export function PostcardScreen({slot,variant,onClose}:{slot:string;variant:string;onClose:()=>void}){
 const {locale}=useUi(),n=locale==="en-GB"?1:0,l=(pt:string,en:string)=>n?en:pt;
 const entry=postcardFilms.find(e=>e.slot===slot&&e.film.locale===variant);
 const [progress,setProgress]=useState<ItemProgress>({seen:true,position:0,completed:false});
 const [quiz,setQuiz]=useState(false),[answer,setAnswer]=useState<boolean|null>(null);
 if(!entry)return <section className="practice"><p>{l("Vídeo ainda indisponível nesta variante.","Video unavailable for this variety.")}</p><button onClick={onClose}>{l("Continuar","Continue")}</button></section>;
 const voice=variant==="en-GB"?["Alba · University of Edinburgh","https://datashare.ed.ac.uk/handle/10283/3270","https://creativecommons.org/licenses/by/4.0/"]:variant==="en-US"?["LJ Speech · Linda Johnson","https://keithito.com/LJ-Speech-Dataset/","https://creativecommons.org/publicdomain/mark/1.0/"]:["Sharvard · University of Edinburgh","https://datashare.ed.ac.uk/handle/10283/574","https://creativecommons.org/licenses/by/3.0/"];
 return <section className="postcard-screen">
 {!quiz?<><FilmPlayer film={entry.film} initial={progress} save={patch=>setProgress(p=>({...p,...patch}))} active onClose={onClose} preferSupport/>
 <button type="button" onClick={()=>setQuiz(true)}>{l("Pergunta cultural","Cultural question")}</button></>:<section className="practice"><h2>{entry.quiz[n]}</h2><div className="choices">{[false,true].map(ok=><button type="button" key={String(ok)} disabled={answer===true} onClick={()=>setAnswer(ok)}>{entry.quiz[(ok?2:4)+n]}</button>)}</div>
 {answer!==null&&<p role="status">{answer?l("Isso mesmo!","That's right!"):l("Tente novamente ou reveja o filme.","Try again or watch again.")}</p>}
 <button type="button" className="secondary" onClick={()=>{setQuiz(false);setAnswer(null);}}>{l("Rever vídeo","Watch again")}</button>
 <button type="button" onClick={onClose}>{l("Continuar a prática","Continue practising")}</button></section>}
 <details><summary>{l("Fontes e créditos","Sources and credits")}</summary><p>{l("Narração sintética de prévia","Synthetic preview narration")} · <a href={voice[1]} target="_blank" rel="noreferrer">{voice[0]}</a> · <a href={voice[2]} target="_blank" rel="noreferrer">{l("Licença","Licence")}</a></p><p><a href={entry.source} target="_blank" rel="noreferrer">{l("Referência cultural","Cultural reference")}</a></p>
 <ul>{entry.credits.map(([title,author,lic,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a> · {author} · {lic.startsWith("CC BY")?<a href={"https://creativecommons.org/licenses/by/"+lic.split(" ").at(-1)+"/"} target="_blank" rel="noreferrer">{lic}</a>:lic} · {l("Ajuste de tamanho e enquadramento","Resized and reframed")}</li>)}</ul></details>
 </section>;
}
