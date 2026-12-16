import {useState} from "react";
import {RuneIcon} from "./RuneIcon";
import type {Game} from "./lib/collections/model";
export function ScreenArt({src,external=false,provider}:{src?:string;external?:boolean;provider?:string}){
 const [failed,setFailed]=useState(false);
 return <span className={"room-screen-art"+(external?" external-screen-art":"")} aria-hidden="true">
 {src&&!failed?<img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<span className="screen-art-fallback"><RuneIcon name="play"/>{provider&&<small>{provider}</small>}</span>}
 <span className="screen-art-play"><RuneIcon name="play"/></span></span>;
}
export function GameTileArt({game}:{game:Game}){
 if(game.engine==="enchanted-doors")return <span className="room-screen-art" aria-hidden="true" style={{display:"flex",alignItems:"end",justifyContent:"center",gap:"5%",paddingBottom:"5%",background:"radial-gradient(#805283,#221930)"}}>{["#be3443","#2782c9","#248756"].map((background,i)=><i key={i} style={{width:"24%",height:i===1?"82%":"68%",background,borderRadius:"55% 55% 4% 4% / 35% 35% 4% 4%",border:"3px solid #e6ba76",color:"#ffdc88",fontStyle:"normal",display:"grid",placeItems:"center"}}>✦</i>)}<span className="screen-art-play"><RuneIcon name="play"/></span></span>;
 if(game.engine==="mercado-encantado")return <span className="room-screen-art game-market-art" aria-hidden="true"><span className="market-tile-cast">{["horse","sheep","goose","capybara"].map(animal=><i key={animal} className={"market-tile-"+animal}/>)}</span><span className="screen-art-play"><RuneIcon name="play"/></span></span>;
 if(game.engine==="sound-hunt")return <span className="room-screen-art game-hunt-art" aria-hidden="true"><svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id={"hunt-bg-"+game.id} x2="1" y2="1"><stop stopColor="#284758"/><stop offset="1" stopColor="#695185"/></linearGradient></defs><rect width="320" height="180" rx="8" fill={"url(#hunt-bg-"+game.id+")"}/><circle cx="160" cy="90" r="70" fill="#e1c88c" opacity=".14"/><path d="M37 67h46l-7 54q-16 9-32 0z" fill="#a4d8ec" stroke="#f1e5c8" strokeWidth="3"/><path d="M43 89q18 5 35 0l-4 29q-14 6-28 0z" fill="#59a9d0"/><path d="M121 61l25-9 30 9 23-10v67l-23 10-30-10-25 9z" fill="#f3d9a1" stroke="#795b3b" strokeWidth="3"/><path d="M146 52v66m30-57v67M131 92l15-14 30 22 13-21" fill="none" stroke="#75916f" strokeWidth="4"/><path d="M234 69l50-5 2 14q-10 5 2 10l2 15-51 8-2-15q9-4-3-10z" fill="#edb86f" stroke="#9c653f" strokeWidth="3"/><path d="M270 65l5 39" stroke="#9c653f" strokeDasharray="3 4" strokeWidth="2"/><path d="M149 35q11-10 22 0m-28-7q17-17 34 0" fill="none" stroke="#f3d58e" strokeWidth="3" strokeLinecap="round"/></svg><span className="screen-art-play"><RuneIcon name="play"/></span></span>;
 return <ScreenArt src={game.cover}/>;
}
