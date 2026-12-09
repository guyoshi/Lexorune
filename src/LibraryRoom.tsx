import {useState} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import "./library-room.css";
export const libraryGenres=[
 {id:"adventure",pt:"Aventura e fantasia",en:"Adventure and fantasy",symbol:"✦",color:"#527f93"},
 {id:"culture",pt:"Mundo e culturas",en:"World and cultures",symbol:"◎",color:"#487b63"},
 {id:"history",pt:"História e pessoas",en:"History and people",symbol:"⌛",color:"#a16d45"},
 {id:"humour",pt:"Humor e cotidiano",en:"Humour and everyday life",symbol:"☀",color:"#ad8261"},
 {id:"mystery",pt:"Mistério e suspense",en:"Mystery and suspense",symbol:"◇",color:"#7661a1"},
 {id:"classics",pt:"Clássicos e lendas",en:"Classics and legends",symbol:"❧",color:"#914e61"}
] as const;
type Genre=typeof libraryGenres[number]["id"];
type Book={id:string;genre:Genre;title:string;minutes:number;requiredChunks:readonly string[];rights:"original"|"public-domain-verified"|"licensed"};
// Empty until the creator commissions and approves real texts. No fake cards or progression.
export const libraryCatalogue:readonly Book[]=[];
export function LibraryRoom(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [genre,setGenre]=useState<Genre|null>(null),[collection,setCollection]=useState(false);
 const chosen=libraryGenres.find(g=>g.id===genre);
 return <section className="library-room" aria-label={l("Biblioteca de Lexoland","Lexoland Library")}>
 <div className="library-room-art" aria-hidden="true">
 <svg viewBox="0 0 840 390" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="lr-wall" x2="0" y2="1"><stop stopColor="#e9d8bd"/><stop offset="1" stopColor="#c9aa89"/></linearGradient><linearGradient id="lr-sky" x2="0" y2="1"><stop stopColor="#99c6db"/><stop offset="1" stopColor="#e8e4ad"/></linearGradient><radialGradient id="lr-glow"><stop stopColor="#fff4c9" stopOpacity=".8"/><stop offset="1" stopColor="#fff4c9" stopOpacity="0"/></radialGradient></defs>
 <rect width="840" height="390" fill="url(#lr-wall)"/><path d="M0 0h840v24H0ZM0 245h840v18H0Z" fill="#795640"/><path d="M0 264h840v126H0Z" fill="#b48b68"/><path d="M0 264 280 390M160 264 340 390M330 264 390 390M510 264 450 390M680 264 500 390M840 264 560 390M0 310h840M0 350h840" stroke="#967252" strokeWidth="2" opacity=".65"/>
 <path d="M331 229V94a89 89 0 0 1 178 0v135Z" fill="#77553e"/><path d="M341 219V94a79 79 0 0 1 158 0v125Z" fill="url(#lr-sky)"/><path d="M341 175q46-57 83-22t75-18v84H341Z" fill="#82a781"/><path d="M420 15v205M342 114h156" stroke="#9e7954" strokeWidth="8"/><path d="M332 224h176v9H332Z" fill="#8d6949"/>
 {[32,572].map(x=><g key={x} transform={`translate(${x} 39)`}><rect x="-7" y="-7" width="247" height="220" rx="8" fill="#75513d"/><rect x="3" y="5" width="227" height="197" rx="3" fill="#a9815c"/>{[65,130,195].map(y=><g key={y}><rect x="7" y={y-54} width="219" height="54" fill="#8f6c50"/><rect x="3" y={y} width="227" height="8" fill="#d0a978"/><path d={`M11 ${y-50}h210`} stroke="#b48c65" strokeWidth="2"/></g>)}<path d="M112 5v197" stroke="#75513d" strokeWidth="7"/></g>)}
 <ellipse cx="420" cy="331" rx="177" ry="43" fill="#79628e"/><ellipse cx="420" cy="331" rx="153" ry="32" fill="#a18cb2"/><ellipse cx="420" cy="331" rx="127" ry="23" fill="none" stroke="#d4bd9f" strokeWidth="2"/>
 <g transform="translate(420 269)"><path d="M-78 3v60M78 3v60" stroke="#72513d" strokeWidth="13" strokeLinecap="round"/><ellipse rx="112" ry="28" fill="#876143"/><ellipse cy="-6" rx="112" ry="25" fill="#d4ab7b"/><path d="M-4-17 8-7-2 2-16-9Z" fill="#e0bf91" opacity=".5"/><path d="M58-12v-32" stroke="#795642" strokeWidth="4"/><path d="M41-43q17-23 34 0Z" fill="#e3c578"/><circle cx="58" cy="-41" r="44" fill="url(#lr-glow)"/></g>
 <g transform="translate(288 281)"><path d="M-19 8h38l-5 35h-28Z" fill="#ba7955"/><path d="M0 8V-37M0-15-23-40M0-8 22-33" stroke="#4c7656" strokeWidth="5" strokeLinecap="round"/><ellipse cx="-18" cy="-38" rx="13" ry="8" transform="rotate(35 -18 -38)" fill="#709e68"/><ellipse cx="19" cy="-31" rx="13" ry="8" transform="rotate(-35 19 -31)" fill="#709e68"/><ellipse cy="-39" rx="10" ry="15" fill="#83ad70"/></g>
 <g transform="translate(545 307)"><path d="M-29 17v22M29 17v22" stroke="#6e503e" strokeWidth="8"/><rect x="-33" y="-36" width="66" height="60" rx="16" fill="#617b94"/><rect x="-40" y="0" width="80" height="24" rx="10" fill="#7892aa"/></g>
 <circle cx="416" cy="125" r="128" fill="url(#lr-glow)" opacity=".34"/>
 </svg><img src="/mascot/lexo-head-happy.webp" alt="" className="library-lexo" decoding="async" draggable={false}/></div>
 <div className="library-room-title"><h3>{l("Biblioteca de Lexoland","Lexoland Library")}</h3><span>{l("Uma história de cada vez.","One story at a time.")}</span></div>
 {!collection?<><div className="library-recommend"><RuneIcon name="book"/><div><h4>{l("Sua próxima leitura","Your next read")}</h4><p>{l("As primeiras histórias ainda estão sendo preparadas.","The first stories are still being prepared.")}</p></div></div><button type="button" className="secondary library-browse" onClick={()=>setCollection(true)}>{l("Explorar gêneros","Explore genres")}</button></>:<><div className="library-section-head"><button type="button" className="text-button" onClick={()=>{setCollection(false);setGenre(null);}}>{l("Voltar à estante","Back to the shelf")}</button><h4>{l("Escolha o que gosta de ler","Choose what you enjoy reading")}</h4></div><div className="library-genres">{libraryGenres.map(g=><button type="button" key={g.id} aria-pressed={genre===g.id} className={"library-genre"+(genre===g.id?" selected":"")} onClick={()=>setGenre(g.id)}><span className="library-genre-icon" style={{background:g.color}} aria-hidden="true">{g.symbol}</span><span>{l(g.pt,g.en)}</span></button>)}</div>{chosen&&<div className="library-empty" role="status"><strong>{l(chosen.pt,chosen.en)}</strong><p>{l("Ainda não há histórias disponíveis neste gênero.","No stories are available in this genre yet.")}</p></div>}</>}
 </section>;
}

export function LibraryBackdrop(){return <> <div className="library-room-art" aria-hidden="true">
 <svg viewBox="0 0 840 390" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="lr-wall" x2="0" y2="1"><stop stopColor="#e9d8bd"/><stop offset="1" stopColor="#c9aa89"/></linearGradient><linearGradient id="lr-sky" x2="0" y2="1"><stop stopColor="#99c6db"/><stop offset="1" stopColor="#e8e4ad"/></linearGradient><radialGradient id="lr-glow"><stop stopColor="#fff4c9" stopOpacity=".8"/><stop offset="1" stopColor="#fff4c9" stopOpacity="0"/></radialGradient></defs>
 <rect width="840" height="390" fill="url(#lr-wall)"/><path d="M0 0h840v24H0ZM0 245h840v18H0Z" fill="#795640"/><path d="M0 264h840v126H0Z" fill="#b48b68"/><path d="M0 264 280 390M160 264 340 390M330 264 390 390M510 264 450 390M680 264 500 390M840 264 560 390M0 310h840M0 350h840" stroke="#967252" strokeWidth="2" opacity=".65"/>
 <path d="M331 229V94a89 89 0 0 1 178 0v135Z" fill="#77553e"/><path d="M341 219V94a79 79 0 0 1 158 0v125Z" fill="url(#lr-sky)"/><path d="M341 175q46-57 83-22t75-18v84H341Z" fill="#82a781"/><path d="M420 15v205M342 114h156" stroke="#9e7954" strokeWidth="8"/><path d="M332 224h176v9H332Z" fill="#8d6949"/>
 {[32,572].map(x=><g key={x} transform={`translate(${x} 39)`}><rect x="-7" y="-7" width="247" height="220" rx="8" fill="#75513d"/><rect x="3" y="5" width="227" height="197" rx="3" fill="#a9815c"/>{[65,130,195].map(y=><g key={y}><rect x="7" y={y-54} width="219" height="54" fill="#8f6c50"/><rect x="3" y={y} width="227" height="8" fill="#d0a978"/><path d={`M11 ${y-50}h210`} stroke="#b48c65" strokeWidth="2"/></g>)}<path d="M112 5v197" stroke="#75513d" strokeWidth="7"/></g>)}
 <ellipse cx="420" cy="331" rx="177" ry="43" fill="#79628e"/><ellipse cx="420" cy="331" rx="153" ry="32" fill="#a18cb2"/><ellipse cx="420" cy="331" rx="127" ry="23" fill="none" stroke="#d4bd9f" strokeWidth="2"/>
 <g transform="translate(420 269)"><path d="M-78 3v60M78 3v60" stroke="#72513d" strokeWidth="13" strokeLinecap="round"/><ellipse rx="112" ry="28" fill="#876143"/><ellipse cy="-6" rx="112" ry="25" fill="#d4ab7b"/><path d="M-4-17 8-7-2 2-16-9Z" fill="#e0bf91" opacity=".5"/><path d="M58-12v-32" stroke="#795642" strokeWidth="4"/><path d="M41-43q17-23 34 0Z" fill="#e3c578"/><circle cx="58" cy="-41" r="44" fill="url(#lr-glow)"/></g>
 <g transform="translate(288 281)"><path d="M-19 8h38l-5 35h-28Z" fill="#ba7955"/><path d="M0 8V-37M0-15-23-40M0-8 22-33" stroke="#4c7656" strokeWidth="5" strokeLinecap="round"/><ellipse cx="-18" cy="-38" rx="13" ry="8" transform="rotate(35 -18 -38)" fill="#709e68"/><ellipse cx="19" cy="-31" rx="13" ry="8" transform="rotate(-35 19 -31)" fill="#709e68"/><ellipse cy="-39" rx="10" ry="15" fill="#83ad70"/></g>
 <g transform="translate(545 307)"><path d="M-29 17v22M29 17v22" stroke="#6e503e" strokeWidth="8"/><rect x="-33" y="-36" width="66" height="60" rx="16" fill="#617b94"/><rect x="-40" y="0" width="80" height="24" rx="10" fill="#7892aa"/></g>
 <circle cx="416" cy="125" r="128" fill="url(#lr-glow)" opacity=".34"/>
 </svg><img src="/mascot/lexo-head-happy.webp" alt="" className="library-lexo" decoding="async" draggable={false}/></div>
</>;}
