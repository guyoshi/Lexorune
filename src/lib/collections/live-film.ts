// Filmes do Claude: visual SVG único desenhado ao vivo + áudio por idioma (Opus/WebM).
// film-data.js define window.FILM; film.js lê window.FILM e expõe window.LexoFilm.
// O timing do idioma ajusta o fim de cada fala, e a boca segue esse timing.
import type {LiveFilm} from "./model.ts";
type Line={id:string;end:number};
type Runtime={mount(el:HTMLElement):void;render(t:number):void;duration():number;setLang?:(lang:string)=>void;setRasterCharacters?:(characters:Record<string,unknown>)=>void};
type FilmWindow=Window&{FILM?:{lines:Line[]};LexoFilm?:Runtime};
let loaded:string|null=null,pending:Promise<void>|null=null;
function script(src:string){return new Promise<void>((ok,fail)=>{const s=document.createElement("script");s.src=src;s.async=false;s.dataset.liveFilm="1";s.onload=()=>ok();s.onerror=()=>fail(new Error("film script "+src));document.head.appendChild(s);});}
async function runtime(live:LiveFilm){
 const key=live.data+"|"+live.script;
 if(loaded!==key||!(window as FilmWindow).LexoFilm){
  if(!pending||loaded!==key){loaded=key;document.querySelectorAll("script[data-live-film]").forEach(s=>s.remove());pending=script(live.data).then(()=>script(live.script+(isVillageFilm(live)?"?art=raster-v1":""))).catch(e=>{loaded=null;pending=null;throw e;});}
  await pending;
 }
 const w=window as FilmWindow;if(!w.LexoFilm||!w.FILM)throw new Error("film runtime");return {film:w.FILM,player:w.LexoFilm};
}
const isVillageFilm=(live:LiveFilm)=>live.script==="/collections/films/welcome-to-our-village/film.js";
export async function mountLiveFilm(live:LiveFilm,el:HTMLElement){
 const [{film,player},ends,characters]=await Promise.all([runtime(live),fetch(live.timing).then(r=>{if(!r.ok)throw new Error("timing");return r.json() as Promise<Record<string,number>>;}),isVillageFilm(live)?import("./village-raster-characters").then(m=>m.villageRasterCharacters()):Promise.resolve(null)]);
 if(characters){if(!player.setRasterCharacters)throw new Error("outdated village film renderer");player.setRasterCharacters(characters);}
 for(const line of film.lines)if(typeof ends[line.id]==="number")line.end=ends[line.id];
 player.setLang?.(/\/([a-z]{2})\.json$/.exec(live.timing)?.[1]??"en");player.mount(el);return player;
}
