import {useId} from "react";
// Original lightweight SVG scenery. Landmarks are in world coordinates, not screen percentages.
const terrains=[
 {ids:["island.greet","island.courtesy"],x:230,y:230,rx:205,ry:115,kind:"village"},
 {ids:["island.name"],x:548,y:111,rx:107,ry:82,kind:"grove"},
 {ids:["island.identify"],x:548,y:290,rx:120,ry:76,kind:"beach"},
 {ids:["island.state"],x:970,y:110,rx:155,ry:91,kind:"mountain"},
 {ids:["island.need","island.location"],x:1080,y:274,rx:227,ry:100,kind:"lagoon"},
 {ids:["island.help"],x:1400,y:125,rx:130,ry:93,kind:"lighthouse"},
 {ids:["island.book"],x:1400,y:285,rx:125,ry:80,kind:"ruins"},
 {ids:["island.boss"],x:1650,y:192,rx:120,ry:137,kind:"portal"}
] as const;
function Tree({x,y,scale=1}:{x:number;y:number;scale?:number}){return <g transform={`translate(${x} ${y}) scale(${scale})`}><ellipse cy="10" rx="15" ry="5" fill="#204f54" opacity=".22"/><path d="M-3 9 2-17 6 9Z" fill="#936c4b"/><path d="M0-12Q-21-26-26-9Q-14-14 0-12Q-12-36 3-37Q11-26 0-12Q18-31 27-16Q14-17 0-12Q24-12 18 2Q10-6 0-12Z" fill="#357e69"/><path d="M0-12Q-12-36 3-37Q11-26 0-12" fill="#79bd79"/></g>;}
function House({x,y,roof}:{x:number;y:number;roof:string}){return <g transform={`translate(${x} ${y})`}><ellipse cy="23" rx="29" ry="8" fill="#315959" opacity=".22"/><path d="M-23-8 0-19 25-6V17L0 29-23 16Z" fill="#fff1cd"/><path d="M0 5 25-6V17L0 29Z" fill="#d4b28b"/><path d="M-30-7-7-35 31-7 0 9Z" fill={roof} stroke="#725a66" strokeWidth="1.5"/><path d="M-9 10V23L0 27V14Z" fill="#84634d"/><path d="M7 10l10-5v10l-10 5Z" fill="#6ba6b7"/></g>;}
function Boat({x,y}:{x:number;y:number}){return <g className="archipelago-boat" transform={`translate(${x} ${y})`}><ellipse cy="30" rx="52" ry="14" fill="#dcf8ef" opacity=".65"/><path d="M-48 4 52 4 33 26-28 26Z" fill="#875c43" stroke="#573f42" strokeWidth="2"/><path d="M-41 5 42 5 28 16-26 16Z" fill="#e1b77d"/><path d="M0 3V-51" stroke="#6b5545" strokeWidth="4"/><path d="M-4-48-36-2-4-2Z" fill="#fff0bf"/><path d="M4-43 34-2H4Z" fill="#d0b4e9"/><path d="M0-51 23-45 0-39Z" fill="#f3c36c"/></g>;}
export function ArchipelagoArt({visible,width,variant}:{visible:ReadonlySet<string>;width:number;variant:string}){
 const uid=useId().replace(/:/g,""),water=uid+"sea",grass=uid+"grass",sand=uid+"sand";
 const roof=variant.startsWith("es")?"#bf694a":variant==="en-US"?"#587caa":"#7766ad";
 return <svg className="archipelago-art" width={width} height="400" viewBox={`0 0 ${width} 400`} aria-hidden="true" focusable="false">
 <defs><linearGradient id={water} x2=".2" y2="1"><stop stopColor="#b0e1df"/><stop offset="1" stopColor="#559fb9"/></linearGradient><linearGradient id={grass} x2=".2" y2="1"><stop stopColor="#c5df96"/><stop offset="1" stopColor="#73b58a"/></linearGradient><linearGradient id={sand} x2="0" y2="1"><stop stopColor="#fff0c1"/><stop offset="1" stopColor="#dfbd87"/></linearGradient></defs>
 <rect width={width} height="400" fill={`url(#${water})`}/>
 <g fill="none" stroke="#e5fbef" strokeWidth="2.5" strokeLinecap="round" opacity=".7">{Array.from({length:Math.ceil(width/125)*3},(_,i)=>{const x=(i*127+32)%width,y=35+(i*83)%344;return <path key={i} d={`M${x} ${y}q14-5 28 0m-21 7h12`}/>;})}</g>
 {terrains.filter(t=>t.ids.some(id=>visible.has(id))).map((t,i)=><g key={t.kind} className="archipelago-terrain" transform={`translate(${t.x} ${t.y})`}>
  <ellipse cy={15} rx={t.rx+12} ry={t.ry+10} fill="#e0f6e1" opacity=".7"/>
  <path d="M-1 -1" fill="none"/>
  <path transform={`scale(${t.rx/100} ${t.ry/64})`} d="M-100 0Q-96-31-65-43Q-28-63 7-58Q44-64 71-38Q108-22 98 9Q90 42 52 57Q15 70-25 57Q-67 58-92 32Z" fill="#92775e" translate="0 8"/>
  <path transform={`scale(${t.rx/100} ${t.ry/64}) translate(0 -7)`} d="M-100 0Q-96-31-65-43Q-28-63 7-58Q44-64 71-38Q108-22 98 9Q90 42 52 57Q15 70-25 57Q-67 58-92 32Z" fill={`url(#${sand})`} stroke="#e5ca99" strokeWidth="2"/>
  <path transform={`scale(${t.rx/115} ${t.ry/78}) translate(0 -9)`} d="M-100 0Q-96-31-65-43Q-28-63 7-58Q44-64 71-38Q108-22 98 9Q90 42 52 57Q15 70-25 57Q-67 58-92 32Z" fill={`url(#${grass})`}/>
  {t.kind==="village"&&<><House x={-70} y={-51} roof={roof}/><House x={-10} y={-73} roof={roof}/><Tree x={120} y={-35}/><Tree x={-140} y={-15}/><path d="M-120 47Q-25 22 105-21" fill="none" stroke="#fae9bb" strokeWidth="15" strokeLinecap="round"/></>}
  {t.kind==="grove"&&<><Tree x={-52} y={-19}/><Tree x={46} y={-28}/><Tree x={65} y={14} scale={.8}/><g fill="#f4d0a4"><circle cx="-24" cy="33" r="4"/><circle cx="-36" cy="23" r="3"/></g></>}
  {t.kind==="beach"&&<><Tree x={-64} y={-16}/><Tree x={54} y={-17}/><path d="M-65 35q33 14 60 7" fill="none" stroke="#fff1ce" strokeWidth="8"/><path d="m45 21 15-10 13 10-13 12Z" fill="#e69f82"/></>}
  {t.kind==="mountain"&&<><path d="M-108-8-56-79 0-7 53-75 107-1Z" fill="#789995"/><path d="M-77-50-56-79-34-49-56-58Z M31-44 53-75 73-43 53-50Z" fill="#f1f3df"/><Tree x={108} y={14}/></>}
  {t.kind==="lagoon"&&<><path d="M-70-34q44-25 75 4t-4 42q-40 25-66 0t-5-46Z" fill="#73c9c4" stroke="#d3efce" strokeWidth="6"/><Tree x={-145} y={-25}/><Tree x={145} y={-28}/><House x={57} y={-48} roof={roof}/><path d="M-112 26Q3 45 131-21" fill="none" stroke="#fae9bb" strokeWidth="12" strokeLinecap="round"/></>}
  {t.kind==="lighthouse"&&<><g transform="translate(-60 -23)"><path d="M-15 26-9-56H9L15 26Z" fill="#ffefcb" stroke="#b48b72" strokeWidth="2"/><path d="M-12-24H12L10-10H-10Z" fill="#bf695a"/><path d="M-15-57H15V-38H-15Z" fill="#ffe59e" stroke="#816d73" strokeWidth="3"/><path d="m-20-57 20-20 20 20Z" fill={roof}/></g><Tree x={75} y={0}/></>}
  {t.kind==="ruins"&&<><g transform="translate(43 -28)" fill="#b9b5aa" stroke="#777e82" strokeWidth="2"><path d="M-47 34V-20H-31V34Z M-9 34V-20H7V34Z M29 34V-20H45V34Z"/><path d="M-56-20-4-49 54-20Z" fill="#d7ccbb"/><path d="M-59 35H58V42H-59Z"/></g><Tree x={-60} y={-14}/></>}
  {t.kind==="portal"&&<><g transform="translate(0 -42)"><ellipse rx="39" ry="58" fill="#63528e" stroke="#f7e0a1" strokeWidth="8"/><ellipse rx="27" ry="45" fill="#bca9f0"/><path d="M0-31 14 0 0 31-14 0Z" fill="#fff4c9"/></g><Tree x={-75} y={25}/><Tree x={75} y={25}/></>}
 </g>)}
 {visible.has("island.repair")&&<Boat x={760} y={124}/>}
 {visible.has("island.have")&&<Boat x={760} y={290}/>}
 </svg>;
}
