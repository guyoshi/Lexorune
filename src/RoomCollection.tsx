import {useBackLayer} from "./lib/use-back-history";
import {Suspense,useEffect,useMemo,useRef,useState} from "react";
import {gameEngines,registeredGameEngines} from "./lib/collections/game-engines";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {createSpeechPlayer} from "./lib/speech";
import type {AudioState} from "./lib/speech";
import {beginSpeechDucking,playRoomEffect} from "./lib/sfx";
import {collectionCatalogue} from "./lib/collections/catalogue";
import {collectionKey,eligibleCollection,itemKey,libraryGenres,parseCollectionProgress,updateCollectionProgress} from "./lib/collections/model";
import type {Book,Film,Game,CollectionItem,CollectionProgress,ItemProgress,RoomKind,Segment,Genre} from "./lib/collections/model";
import {Tip} from "./Tip";
type L=(pt:string,en:string)=>string;
type Save=(patch:Partial<ItemProgress>)=>void;
const emptyProgress:ItemProgress={seen:false,position:0,completed:false};
function readProgress(key:string){try{return parseCollectionProgress(JSON.parse(localStorage.getItem(key)??"null"));}catch{return parseCollectionProgress(null);}}
function storeProgress(key:string,value:CollectionProgress){try{localStorage.setItem(key,JSON.stringify(value));}catch{/* optional local metadata */}}
export function RoomCollection({kind,variant,adventureId,approved,preview,active,previewItems}:{kind:RoomKind;variant:string;adventureId?:string;approved:readonly string[];preview:boolean;active:boolean;previewItems?:readonly CollectionItem[]}){
 const {locale}=useUi(),l:L=(pt,en)=>locale==="en-GB"?en:pt;
 const key=!preview&&adventureId?collectionKey(adventureId,variant):null;
 const [progress,setProgress]=useState<CollectionProgress>(()=>key?readProgress(key):parseCollectionProgress(null)),current=useRef(progress);
 const [selected,setSelected]=useState<CollectionItem|null>(null),[browse,setBrowse]=useState(false),[genre,setGenre]=useState<Genre|null>(null),[limit,setLimit]=useState(12);
 const catalogue=useMemo(()=>eligibleCollection(preview&&previewItems?previewItems:collectionCatalogue,kind,variant,approved,registeredGameEngines),[kind,variant,approved,preview,previewItems]);
 const available=selected?catalogue.find(x=>itemKey(x)===itemKey(selected)):undefined;
 useBackLayer(browse?1:0,()=>{setBrowse(false);setGenre(null);setLimit(12);return true;},75);
 useBackLayer(available?1:0,()=>{setSelected(null);return true;},80);
 function save(item:CollectionItem,patch:Partial<ItemProgress>){const next=updateCollectionProgress(current.current,item,patch);current.current=next;setProgress(next);if(key)storeProgress(key,next);}
 function open(item:CollectionItem){save(item,{seen:true});setSelected(item);playRoomEffect(kind,"select");}
 const status=(item:CollectionItem)=>progress[itemKey(item)]??emptyProgress;
 const sorted=[...catalogue].sort((a,b)=>Number(status(a).completed)-Number(status(b).completed)||Number(status(b).position>0)-Number(status(a).position>0)||Number(status(a).seen)-Number(status(b).seen));
 const filtered=browse?sorted.filter(x=>!genre||x.kind!=="library"||x.genre===genre):sorted;
 const items=filtered.slice(0,browse?limit:3);
 const empty=kind==="library"?l("As primeiras histórias ainda estão sendo preparadas.","The first stories are still being prepared."):kind==="cinema"?l("As primeiras sessões ainda estão sendo preparadas.","The first screenings are still being prepared."):l("Os brinquedos estão chegando. Os jogos serão abertos aqui quando estiverem prontos.","The attractions are on their way. Games will open here when ready.");
 if(available){return <div className="room-content"><button className="secondary room-inline" type="button" onClick={()=>setSelected(null)}><RuneIcon name="back"/>{l("Voltar à coleção","Back to collection")}</button>{available.kind==="library"?<BookReader key={itemKey(available)} book={available} initial={status(available)} save={patch=>save(available,patch)} active={active}/>:available.kind==="cinema"?<FilmPlayer key={itemKey(available)} film={available} initial={status(available)} save={patch=>save(available,patch)} active={active}/>:<GameSlot item={available} active={active} onFinish={()=>save(available,{completed:true})}/>}</div>;}
 return <div className="room-content">
 <div className="room-section-heading"><h2>{browse?l("Coleção","Collection"):kind==="library"?l("Sua próxima leitura","Your next read"):kind==="cinema"?l("Próxima sessão","Next screening"):l("Escolha um jogo","Choose a game")}</h2><Tip>{l("Só aparecem conteúdos adequados às fases já aprovadas. Ler, ouvir ou assistir é opcional e não comprova domínio.","Only material matched to approved stages appears. Reading, listening or watching is optional and does not prove mastery.")}</Tip></div>
 {browse&&kind==="library"&&<div className="room-genres"><button className="secondary" type="button" aria-pressed={!genre} onClick={()=>{setGenre(null);setLimit(12);}}>{l("Todos","All")}</button>{libraryGenres.map(g=><button type="button" key={g.id} className="secondary" aria-pressed={genre===g.id} onClick={()=>{setGenre(g.id);setLimit(12);}}><span aria-hidden="true" style={{color:g.color}}>{g.symbol}</span> {l(g.pt,g.en)}</button>)}</div>}
 {!items.length?<div className="room-empty" role="status"><RuneIcon name={kind==="library"?"book":kind==="cinema"?"play":"smile"}/><p>{catalogue.length?l("Nenhum conteúdo disponível nesta seleção.","No material available in this selection."):empty}</p></div>:<div className="room-catalogue">{items.map((item,index)=><button type="button" key={itemKey(item)} className={"secondary room-item"+(!browse&&index===0?" recommended":"")} data-sfx="none" onClick={()=>open(item)}>{item.cover?<img src={item.cover} alt="" loading="lazy" decoding="async"/>:<span className="room-item-symbol"><RuneIcon name={kind==="library"?"book":kind==="cinema"?"play":"smile"}/></span>}<span className="room-item-copy"><strong lang={variant}>{item.title}{!status(item).seen&&<span className="room-new-dot" role="img" aria-label={l("Novo","New")} title={l("Novo","New")}/>}</strong><small>{l(...item.description)} · {item.minutes} min</small>{status(item).completed?<small>{l("Concluído","Finished")}</small>:status(item).position>0?<small>{l("Continuar","Continue")}</small>:null}</span><RuneIcon name="play"/></button>)}</div>}
 {browse&&filtered.length>limit&&<button type="button" className="secondary" onClick={()=>setLimit(n=>n+12)}>{l("Ver mais","Show more")}</button>}
 {!browse?<button type="button" className="secondary" onClick={()=>{setBrowse(true);setLimit(12);}}>{kind==="library"?l("Explorar gêneros","Explore genres"):l("Ver coleção","View collection")}</button>:<button type="button" className="secondary" onClick={()=>{setBrowse(false);setGenre(null);}}>{l("Voltar às sugestões","Back to suggestions")}</button>}
 </div>;
}
function Passage({segment,variant,choose}:{segment:Segment;variant:string;choose:(term:string,meaning:string)=>void}){
 const {locale}=useUi(),entries=segment.glossary??[];
 if(!entries.length)return <p lang={variant}>{segment.text}</p>;
 const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 const pattern=new RegExp("("+[...entries].sort((a,b)=>b.term.length-a.term.length).map(x=>escape(x.term)).join("|")+")","giu");
 return <p lang={variant}>{segment.text.split(pattern).map((part,i)=>{const entry=entries.find(x=>x.term.toLocaleLowerCase()===part.toLocaleLowerCase());return entry?<button key={i} type="button" className="room-word" onClick={()=>choose(part,entry.meaning[locale==="en-GB"?1:0])}>{part}</button>:part;})}</p>;
}
function BookReader({book,initial,save,active}:{book:Book;initial:ItemProgress;save:Save;active:boolean}){
 const {locale}=useUi(),l:L=(pt,en)=>locale==="en-GB"?en:pt;
 const [page,setPage]=useState(()=>Math.max(0,Math.min(book.pages.length-1,Math.floor(initial.position)))),[audio,setAudio]=useState<AudioState>("idle"),[spoken,setSpoken]=useState(-1),[word,setWord]=useState<{term:string;meaning:string}|null>(null),[finished,setFinished]=useState(initial.completed);
 useBackLayer(word?1:0,()=>{setWord(null);return true;},90);
 const player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null),generation=useRef(0);
 function stop(){generation.current++;player.current?.stop();setAudio("idle");setSpoken(-1);}
 useEffect(()=>{const hidden=()=>{if(document.hidden)stop();};document.addEventListener("visibilitychange",hidden);return()=>{generation.current++;player.current?.stop();document.removeEventListener("visibilitychange",hidden);};},[]);
 useEffect(()=>{if(!active)stop();},[active]);
 function move(next:number){if(next<0||next>=book.pages.length)return;stop();setWord(null);setPage(next);save({position:next});playRoomEffect("library","page");}
 function listen(continuous:boolean){stop();const token=generation.current;player.current??=book.narration==="approved-course-audio"?createCourseAudioPlayer({playbackTimeoutMs:90000,speechTimeoutMs:60000}):createSpeechPlayer(60000);
  const next=(p:number,i:number)=>{if(generation.current!==token)return;const segments=book.pages[p];if(i>=segments.length){if(continuous&&p+1<book.pages.length){setPage(p+1);setWord(null);save({position:p+1});next(p+1,0);return;}setAudio("played");setSpoken(-1);return;}setSpoken(i);player.current!.play(segments[i].text,book.locale,state=>{if(generation.current!==token)return;setAudio(state);if(state==="played")next(p,i+1);else if(state==="fallback")setSpoken(-1);});};next(page,0);
 }
 return <article className="room-reader"><h2 lang={book.locale}>{book.title}</h2><div className="room-reader-tools">{audio==="playing"?<button type="button" className="secondary room-inline" onClick={stop}><RuneIcon name="stop"/>{l("Parar","Stop")}</button>:<><button type="button" className="secondary room-inline" onClick={()=>listen(false)} disabled={!active}><RuneIcon name="sound"/>{l("Ouvir página","Listen to page")}</button><button type="button" className="secondary room-inline" onClick={()=>listen(true)} disabled={!active}><RuneIcon name="play"/>{l("Ouvir livro","Listen to book")}</button></>}<small>{page+1}/{book.pages.length}</small></div>
 <div className="room-paper">{book.pages[page].map((segment,i)=><div key={i} className={spoken===i?"room-spoken":undefined}><Passage segment={segment} variant={book.locale} choose={(term,meaning)=>setWord({term,meaning})}/></div>)}</div>
 {word&&<div className="room-glossary" role="status"><strong lang={book.locale}>{word.term}</strong><span>{word.meaning}</span><button type="button" className="text-button room-inline" onClick={()=>setWord(null)}>{l("Fechar","Close")}</button></div>}
 {audio==="fallback"&&<p role="status">{l("Áudio ou voz regional indisponível neste aparelho. A leitura continua disponível.","Audio or regional voice unavailable on this device. You can still read.")}</p>}
 <div className="room-reader-tools"><button type="button" className="secondary" disabled={page===0} data-sfx="none" onClick={()=>move(page-1)}>{l("Anterior","Previous")}</button>{page+1<book.pages.length?<button type="button" data-sfx="none" onClick={()=>move(page+1)}>{l("Próxima página","Next page")}</button>:<button type="button" disabled={finished} onClick={()=>{stop();setFinished(true);save({completed:true,position:page});}}>{finished?l("Leitura concluída","Finished reading"):l("Concluir leitura","Finish reading")}</button>}</div>
 <small>{book.rights.credit}</small>
 </article>;
}
function FilmPlayer({film,initial,save,active}:{film:Film;initial:ItemProgress;save:Save;active:boolean}){
 const {locale}=useUi(),l:L=(pt,en)=>locale==="en-GB"?en:pt;
 const video=useRef<HTMLVideoElement>(null),release=useRef<(()=>void)|null>(null),last=useRef(initial.position);
 const [error,setError]=useState(false),[retry,setRetry]=useState(0),[finished,setFinished]=useState(initial.completed);
 function unduck(){release.current?.();release.current=null;}
 function remember(){const v=video.current;if(v&&Number.isFinite(v.currentTime)){last.current=v.currentTime;save({position:v.currentTime});}}
 useEffect(()=>{const hidden=()=>{if(document.hidden)video.current?.pause();};document.addEventListener("visibilitychange",hidden);return()=>{document.removeEventListener("visibilitychange",hidden);unduck();};},[]);
 useEffect(()=>{if(!active)video.current?.pause();},[active]);
 return <article className="room-film"><h2 lang={film.locale}>{film.title}</h2><video key={retry} ref={video} controls playsInline preload="metadata" poster={film.cover} src={film.video} onLoadedMetadata={()=>{const v=video.current;if(v&&Number.isFinite(v.duration)&&last.current<v.duration-1)v.currentTime=last.current;}} onPlay={()=>{if(!active){video.current?.pause();return;}unduck();release.current=beginSpeechDucking();}} onPause={()=>{unduck();remember();}} onTimeUpdate={()=>{const v=video.current;if(v&&Math.abs(v.currentTime-last.current)>=5)remember();}} onEnded={()=>{unduck();remember();setFinished(true);save({completed:true});}} onError={()=>{unduck();setError(true);}}><track kind="captions" label={film.locale} srcLang={film.locale} src={film.captions}/></video>
 {error&&<div role="alert"><p>{l("Não foi possível carregar o vídeo.","Could not load the video.")}</p><button type="button" className="secondary" onClick={()=>{setError(false);setRetry(n=>n+1);}}>{l("Tentar novamente","Retry")}</button></div>}
 <div className="room-reader-tools"><button type="button" className="secondary" onClick={()=>{if(video.current)video.current.currentTime=0;remember();}}>{l("Rever do início","Replay from start")}</button><small>{finished?l("Sessão concluída","Screening finished"):null}</small></div>
 <details><summary>{l("Transcrição","Transcript")}</summary>{film.transcript.map((line,i)=><p lang={film.locale} key={i}>{line}</p>)}</details><small>{film.rights.credit}</small></article>;
}

function GameSlot({item,active,onFinish}:{item:Game;active:boolean;onFinish:()=>void}){const {locale}=useUi(),Engine=gameEngines[item.engine];if(!Engine)return <p role="status">{locale==="en-GB"?"Game unavailable.":"Jogo indisponível."}</p>;return <Suspense fallback={<p role="status">{locale==="en-GB"?"Opening game…":"Abrindo jogo…"}</p>}><Engine item={item} active={active} onFinish={onFinish}/></Suspense>;}
