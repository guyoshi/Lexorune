import {useEffect,useRef,useState} from "react";
import {postcardFilms} from "./lib/collections/postcard-films";
import {mountLiveFilm} from "./lib/collections/live-film";
import {useUi} from "./lib/i18n";
import "./room-experience.css";
export function PostalFallback({slot,variant,onContinue,onRetry}:{slot:string;variant:string;onContinue:()=>void;onRetry:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const entry=postcardFilms.find(x=>x.slot===slot&&x.film.locale===variant);
 const canvas=useRef<HTMLDivElement>(null),audio=useRef<HTMLAudioElement>(null),renderer=useRef<{render:(t:number)=>void}|null>(null);
 const [failed,setFailed]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{const live=entry?.film.live,el=canvas.current;if(!live||!el){setFailed(true);setLoading(false);return;}let active=true;
 mountLiveFilm(live,el).then(player=>{if(active){renderer.current=player;player.render(audio.current?.currentTime??0);setLoading(false);}}).catch(()=>{if(active){setFailed(true);setLoading(false);}});
 return()=>{active=false;renderer.current=null;audio.current?.pause();};},[entry]);
 return <section className="postal-recovery">
 {entry&&!failed?<><div className="film-live-frame"><div ref={canvas} className="film-live-canvas" role="img" aria-label={entry.film.title}/>{loading&&<p role="status">{l("Abrindo vídeo…","Opening video…")}</p>}</div><audio ref={audio} controls preload="metadata" src={entry.film.video} onTimeUpdate={e=>renderer.current?.render(e.currentTarget.currentTime)} onSeeked={e=>renderer.current?.render(e.currentTarget.currentTime)} onError={()=>setFailed(true)}/></>:<p role="alert">{l("Não conseguimos carregar o vídeo neste momento.","We couldn't load the video right now.")}</p>}
 <button type="button" className="secondary" onClick={onRetry}>{l("Tentar abrir o postal novamente","Try opening the postcard again")}</button><button type="button" onClick={onContinue}>{l("Continuar a descoberta","Continue the discovery")}</button>
 </section>;
}
