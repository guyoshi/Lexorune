import {useEffect,useId,useRef} from "react";
import {useUi} from "./lib/i18n";
import {readAvatar,avatarAtlasCell,avatarPath} from "./lib/learner-avatar";
import {playSfx} from "./lib/sfx";
import "./backpack-scene.css";

export const backpackObjects=[
 {id:"phrases",pt:"Caderno",en:"Notebook",ptHint:"Expressões e conhecimentos",enHint:"Phrases and knowledge"},
 {id:"journal",pt:"Diário",en:"Journal",ptHint:"Minha jornada de aprendizagem",enHint:"My learning journey"},
 {id:"passport",pt:"Passaporte",en:"Passport",ptHint:"Habilidades e progresso",enHint:"Abilities and progress"},
 {id:"capsules",pt:"Cápsulas",en:"Capsules",ptHint:"Cápsulas do tempo",enHint:"Time capsules"},
 {id:"review",pt:"Fichas",en:"Cards",ptHint:"Revisar conhecimentos",enHint:"Review knowledge"},
 {id:"residents",pt:"Álbum",en:"Album",ptHint:"Meus moradores resgatados",enHint:"My rescued residents"},
 {id:"discoveries",pt:"Postais",en:"Postcards",ptHint:"Minhas descobertas",enHint:"My discoveries"},
 {id:"goal",pt:"Bússola",en:"Compass",ptHint:"Meu objetivo",enHint:"My goal"},
] as const;
export type BackpackObject=typeof backpackObjects[number]["id"];
type Props={onOpen:(item:BackpackObject)=>void;due:number;hasResidents:boolean;returnFocus?:BackpackObject|null;user?:string};

// Original vector UI artwork. Decorative layers have no hit areas or text.
// Real HTML buttons over the compartments provide keyboard and touch access.
export function BackpackScene({onOpen,due,hasResidents,returnFocus,user}:Props){
 const avatar=user?readAvatar(user):null,cell=avatar?avatarAtlasCell(avatar.face):null;
 useEffect(()=>{playSfx("popup");},[]);
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const uid=useId().replace(/:/g,""),stage=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(returnFocus)stage.current?.querySelector<HTMLButtonElement>('[data-object="'+returnFocus+'"]')?.focus({preventScroll:true});},[returnFocus]);
 const button=(item:typeof backpackObjects[number])=><button type="button" className={"pack-object pack-object-"+item.id} key={item.id} data-object={item.id} disabled={item.id==="residents"&&!hasResidents} aria-label={(en?item.en:item.pt)+": "+(en?item.enHint:item.ptHint)+(item.id==="review"&&due>0?" · "+due+" "+l("itens sugeridos","suggested items"):"")} onClick={()=>onOpen(item.id)}><span className="pack-object-art"><PackObjectArt item={item.id}/>{item.id==="review"&&due>0&&<span className="pack-due" aria-hidden="true">{due>99?"99+":due}</span>}</span><span className="pack-tag">{en?item.en:item.pt}</span></button>;
 return <div className="pack-entrance"><div ref={stage} className="pack-stage" role="group" aria-label={l("Objetos da mochila","Backpack objects")}>
  <svg className="pack-shell" viewBox="0 0 600 690" aria-hidden="true" focusable="false">
   <defs>
    <linearGradient id={uid+"canvas"} x1="0" x2=".95" y1="0" y2="1"><stop stopColor="#92b9a9"/><stop offset=".48" stopColor="#5c9484"/><stop offset="1" stopColor="#386c61"/></linearGradient>
    <linearGradient id={uid+"flap"} x1="0" x2=".8" y1="0" y2="1"><stop stopColor="#a8c9b5"/><stop offset="1" stopColor="#689c88"/></linearGradient>
    <linearGradient id={uid+"lining"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#41465b"/><stop offset="1" stopColor="#252f3c"/></linearGradient>
    <linearGradient id={uid+"pocket"} x1="0" x2=".85" y1="0" y2="1"><stop stopColor="#82ae99"/><stop offset="1" stopColor="#4a8272"/></linearGradient>
    <pattern id={uid+"weave"} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 1h7 M1 0v7" stroke="#fff" strokeWidth=".7" opacity=".14"/></pattern>
   </defs>
   <ellipse cx="300" cy="644" rx="241" ry="23" fill="#192d31" opacity=".16"/>
   <g stroke="#354d49" strokeWidth="5" strokeLinejoin="round">
    <path d="M100 229C35 255 20 430 44 543c7 35 33 51 59 31l33-35-9-67-40 45c-11-79 7-190 47-238Z" fill="#598675"/>
    <path d="M500 229c65 26 80 201 56 314-7 35-33 51-59 31l-33-35 9-67 40 45c11-79-7-190-47-238Z" fill="#598675"/>
    <path d="M100 393l-45 8-3 87 49 14M500 393l45 8 3 87-49 14" fill="#a17c52"/>
    <path d="M243 102V69c0-23 23-38 57-38s57 15 57 38v33h-24V76c0-10-12-19-33-19s-33 9-33 19v26Z" fill="#916c48"/>
   </g>
   <g className="pack-flap">
    <path d="M94 221Q77 145 99 104C124 63 213 54 300 58s176 5 201 46q22 41 5 117l-41 20H135Z" fill={"url(#"+uid+"flap)"} stroke="#354d49" strokeWidth="6"/>
    <path d="M115 192q-10-52 7-77c34-32 119-36 178-36s144 4 178 36q17 25 7 77" fill="none" stroke="#e0e6c6" strokeWidth="2" strokeDasharray="5 6" opacity=".85"/>
    <g transform="rotate(-6 300 142)"><rect x="248" y="104" width="104" height="80" rx="6" fill="#fff8e8" stroke="#795b41" strokeWidth="3"/><clipPath id={uid+"photo"}><rect x="256" y="111" width="88" height="66"/></clipPath><rect x="256" y="111" width="88" height="66" fill={avatar?.colour??"#fff8e8"}/>{avatar&&cell?<image href={avatarPath(avatar.face)} x={256-cell[0]*88} y={111-cell[1]*66} width="440" height="198" clipPath={"url(#"+uid+"photo)"} preserveAspectRatio="none"/>:<image href={avatar?avatarPath(avatar.face):"/mascot/lexo-head-happy.webp"} x="256" y="111" width="88" height="66" preserveAspectRatio="xMidYMid slice"/>}<rect x="256" y="111" width="88" height="66" fill="none" stroke="#d9c7a3" strokeWidth="1.5"/></g>
   </g>
   <path d="M79 225Q90 182 151 176h298q61 6 72 49l30 315q7 83-74 93H123q-81-10-74-93Z" fill={"url(#"+uid+"canvas)"} stroke="#354d49" strokeWidth="6"/>
   <path d="M79 225Q90 182 151 176h298q61 6 72 49l30 315q7 83-74 93H123q-81-10-74-93Z" fill={"url(#"+uid+"weave)"} opacity=".8"/>
   <path d="M98 246q1-53 57-57h290q56 4 57 57l17 226q4 27-25 34H106q-29-7-25-34Z" fill={"url(#"+uid+"lining)"} stroke="#bc976a" strokeWidth="12"/>
   <path d="M105 250q-1-49 51-51h288q52 2 51 51l14 218" fill="none" stroke="#dfbd87" strokeWidth="3" strokeDasharray="5 6" strokeLinecap="round"/>
   <path d="M88 472q72-9 212-7t212 7l12 69q9 64-53 75H129q-62-11-53-75Z" fill="#345e55" opacity=".9"/>
   <path d="M102 501q0-24 25-28h346q25 4 25 28l9 80q-2 37-41 39H134q-39-2-41-39Z" fill={"url(#"+uid+"pocket)"} stroke="#354d49" strokeWidth="5"/>
   <path d="M113 504q187-10 374 0" fill="none" stroke="#cfac77" strokeWidth="10" strokeLinecap="round"/>
   <path d="M115 504q185-10 370 0" fill="none" stroke="#f4d4a0" strokeWidth="3" strokeDasharray="3 5"/>
   <path d="M112 522l-5 51q1 32 31 34h324q30-2 31-34l-5-51" fill="none" stroke="#cfdfb8" strokeWidth="2" strokeDasharray="5 6"/>
   <path d="M492 500h14l4 15-12 9-7-9z" fill="#e1b573" stroke="#705841" strokeWidth="2.5"/>
   <path d="M78 305l-6 133M522 305l6 133" fill="none" stroke="#a9cdb5" strokeWidth="3" strokeDasharray="6 7"/>
   <path d="M88 594q19 29 59 30m365-30q-19 29-59 30" fill="none" stroke="#b48b60" strokeWidth="7" strokeLinecap="round"/>
  </svg>
  <div className="pack-main-compartment">{backpackObjects.slice(0,6).map(button)}</div>
  <div className="pack-front-compartment">{backpackObjects.slice(6).map(button)}</div>
 </div></div>;
}

function PackObjectArt({item}:{item:BackpackObject}){
 const ink="#3e3948",cream="#fff0cb";
 const shared={stroke:ink,strokeWidth:2.6,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 return <svg viewBox="0 0 100 90" aria-hidden="true" focusable="false" {...shared}>
 {item==="phrases"&&<g transform="rotate(-8 50 45)"><path d="M19 11h56l9 7v60H26q-7 0-7-9Z" fill="#d89453"/><path d="M24 70h56v7H27q-4 0-4-4Z" fill={cream}/><path d="M19 10h56q5 0 5 7v53H24q-5 0-5-5Z" fill="#f3c06e"/><path d="M28 10v60" fill="none" stroke="#a16b4b"/><path d="M34 22h34v23H34z" fill={cream}/><path d="M41 30h19m-19 6h13" stroke="#b18c60"/><path d="M57 71v11l5-3 5 3V71" fill="#c66b60"/>{[17,29,41,53,65].map(y=><path key={y} d={"M15 "+y+"h10"} fill="none" stroke="#675649" strokeWidth="3.5"/>)}</g>}
 {item==="journal"&&<g transform="rotate(6 50 45)"><path d="M17 11h62v67H24q-7 0-7-7z" fill="#8f5446"/><path d="M25 67h53v10H25q-5 0-5-5Z" fill={cream}/><rect x="17" y="10" width="60" height="60" rx="6" fill="#bd7962"/><path d="M26 13v54M32 17h36v43H32Z" fill="none" stroke="#eec499" strokeDasharray="3 3"/><path d="M48 28c10-9 17 3 7 11l-7 7-8-7c-10-8-3-20 8-11Z" fill="#f3d09d" stroke="#805747"/><path d="M64 37h15v11H64z" fill="#d3a772"/><circle cx="70" cy="42.5" r="2.1" fill="#795541"/></g>}
 {item==="passport"&&<g transform="rotate(-5 50 45)"><path d="M28 8h47l6 6v70H29q-9 0-9-9V17q0-9 8-9z" fill="#403d65"/><path d="M25 74h52v7H30q-5 0-5-3Z" fill={cream}/><rect x="20" y="8" width="56" height="67" rx="6" fill="#645b9a"/><path d="M27 14h42v55H27Z" fill="none" stroke="#c6a674" strokeWidth="1.5"/><circle cx="48" cy="40" r="15" fill="none" stroke="#efcf83"/><path d="M33 40h30m-15-15c-10 8-10 22 0 30 10-8 10-22 0-30m-12 8h24m-24 14h24" stroke="#efcf83" strokeWidth="1.6" fill="none"/><path d="M37 18h22m-17 45h12" stroke="#efcf83" strokeWidth="2"/></g>}
 {item==="capsules"&&<g><g transform="rotate(-13 50 45)"><rect x="12" y="24" width="66" height="47" rx="5" fill="#caa37f"/><path d="M13 26l32 27 32-27" fill="#e4c29a"/></g><g transform="rotate(8 50 45)"><rect x="24" y="18" width="65" height="47" rx="5" fill={cream}/><path d="M25 22l31 26 32-26" fill="#e9cda6"/><path d="M26 63l21-18m40 18L66 45" stroke="#bc9470"/><circle cx="56" cy="47" r="10" fill="#b86262" stroke="#7d4352"/><path d="M52 47l3 3 5-6" fill="none" stroke="#f5d6b3"/></g></g>}
 {item==="review"&&<g><g transform="rotate(-13 50 45)"><rect x="15" y="20" width="64" height="51" rx="5" fill="#e2b96e"/></g><g transform="rotate(11 50 45)"><rect x="22" y="19" width="64" height="51" rx="5" fill="#b3d3cc"/></g><rect x="18" y="23" width="64" height="51" rx="6" fill={cream}/><path d="M30 34h37m-37 8h21" stroke="#b09a76"/><path d="M63 50a11 11 0 1 1-3-7m4-8v10H54" fill="none" stroke="#518475" strokeWidth="3.5"/><path d="M29 63h15" stroke="#b09a76"/></g>}
 {item==="residents"&&<g transform="rotate(5 50 45)"><rect x="12" y="19" width="75" height="55" rx="7" fill="#637d94"/><rect x="17" y="24" width="65" height="45" rx="4" fill="#8db0b9" stroke="#47687b"/><g transform="rotate(-10 47 45)"><rect x="26" y="26" width="44" height="38" rx="2" fill={cream}/><rect x="31" y="30" width="34" height="25" fill="#b9d1c0" stroke="none"/><path d="M39 45c0-7 13-7 13 0 0 6 7 5 5 10H34c-2-5 5-4 5-10Z" fill="#916c58" stroke="none"/>{[[35,39],[42,35],[49,35],[56,39]].map(([x,y])=><ellipse key={x} cx={x} cy={y} rx="3.2" ry="4.3" fill="#916c58" stroke="none"/>)}</g><path d="M13 24v45" stroke="#e2b17d" strokeWidth="4"/></g>}
 {item==="discoveries"&&<g><g transform="rotate(-13 50 45)"><rect x="10" y="20" width="70" height="49" rx="4" fill="#e6c99f"/></g><g transform="rotate(7 50 45)"><rect x="18" y="19" width="73" height="50" rx="4" fill={cream}/><rect x="24" y="25" width="61" height="34" rx="2" fill="#b4d7da" stroke="none"/><circle cx="72" cy="33" r="5" fill="#f8d57d" stroke="none"/><path d="M24 57l15-19 11 11 10-13 25 21Z" fill="#739e89" stroke="none"/><path d="M24 58q19-7 37-4t24 1v4H24z" fill="#5c8b87" stroke="none"/><path d="M30 64h22" stroke="#aa8a6c" strokeWidth="1.5"/></g></g>}
 {item==="goal"&&<g><path d="M44 16v-5q0-6 6-6t6 6v5" fill="none" stroke="#bd915a" strokeWidth="5"/><circle cx="50" cy="47" r="32" fill="#d5aa6d" stroke="#77593f" strokeWidth="3"/><circle cx="50" cy="47" r="26" fill={cream}/><path d="M50 24v5m0 36v5M27 47h5m36 0h5" stroke="#8e765d" strokeWidth="2"/><path d="M66 31 56 52 34 63 44 42Z" fill="#688f91"/><path d="M66 31 56 52 44 42Z" fill="#d47261"/><circle cx="50" cy="47" r="3" fill="#d7a86f"/><path d="M35 32l3 3m24 24 3 3" stroke="#b8a181" strokeWidth="1.5"/></g>}
 </svg>;
}
