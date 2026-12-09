// The same wide continental landscape is used in the Studio and in the learner map.
// Route markers and secrets stay in separate accessible layers above this decorative SVG.
function House({x,y,roof="#a75b5d",scale=1}:{x:number;y:number;roof?:string;scale?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}><ellipse cy="41" rx="60" ry="17" fill="#345d4c" opacity=".22"/><path d="M-45-13 0-33 47-13v51L0 62-45 38Z" fill="#f3d9ac" stroke="#ad815c" strokeWidth="2"/><path d="M0 5 47-13v51L0 62Z" fill="#d3ab84"/><path d="M-55-15 0-57 57-15 0 17Z" fill={roof} stroke="#765765" strokeWidth="3"/><path d="M0-57 57-15 0 17Z" fill="#443953" opacity=".18"/><path d="M-28 15v20l17 9V21Z" fill="#f9ce87"/><path d="M13 18 31 8v22L13 39Z" fill="#f9ce87"/><path d="M-5 25v34L8 54V28Z" fill="#785642"/></g>;
}
function Tree({x,y,s=1}:{x:number;y:number;s?:number}){return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy="27" rx="32" ry="9" fill="#325f4a" opacity=".2"/><path d="M-5-7h10v37H-5Z" fill="#825d44"/><circle cy="-22" r="28" fill="#477c58"/><circle cx="-16" cy="-34" r="18" fill="#6ba66c"/><circle cx="18" cy="-30" r="21" fill="#548f60"/></g>}
const trees:[[number,number],...Array<[number,number]>]=[[48,115],[100,164],[167,121],[258,130],[305,238],[402,119],[465,162],[575,111],[658,158],[756,112],[837,166],[937,115],[1025,165],[1165,118],[1270,147],[1370,105],[1530,184],[1557,395],[1450,650],[1320,704],[1175,656],[990,700],[825,677],[700,713],[545,645],[420,689],[290,635],[110,622],[35,450]];
export function VillageLandscape(){return <svg viewBox="0 0 1600 760" className="village-landscape" preserveAspectRatio="none" aria-hidden="true">
 <defs>
  <linearGradient id="village-sky" x2="0" y2="1"><stop stopColor="#b9dbe0"/><stop offset="1" stopColor="#f4e3b4"/></linearGradient>
  <linearGradient id="village-grass" x2="0" y2="1"><stop stopColor="#b9d49a"/><stop offset="1" stopColor="#78aa75"/></linearGradient>
  <linearGradient id="village-water" x2="1" y2="1"><stop stopColor="#a8dbe2"/><stop offset="1" stopColor="#519baa"/></linearGradient>
  <pattern id="village-field" width="54" height="31" patternUnits="userSpaceOnUse"><path d="M8 24q10-8 20 0m10-15q5-6 10 0" fill="none" stroke="#6b9964" opacity=".24" strokeWidth="2"/></pattern>
 </defs>
 <rect width="1600" height="760" fill="url(#village-grass)"/><path d="M0 0h1600v170q-135 53-274-4t-315 2q-150 50-279 1t-300 13Q190 213 0 151Z" fill="url(#village-sky)"/>
 <path d="M0 169q145-94 302-14t322-5q160-98 297 0t324-16q211-70 355 5v74H0Z" fill="#8fb49b"/>
 <path d="M0 233q171-79 338-1t335-12q156-67 318 17t341-1q139-62 268 6v83H0Z" fill="#74a17e" opacity=".65"/>
 <path d="M0 285q210-69 399-17t351-9q203-68 440 17t410-22v506H0Z" fill="url(#village-grass)"/><path d="M0 285h1600v475H0Z" fill="url(#village-field)"/>
 {/* The river and its bridges distinguish the continental village from the archipelago. */}
 <path d="M1130-30q-134 103-48 200t-7 139q-142 80-31 165t-49 140q-89 84 17 200" stroke="#d7e5cd" strokeWidth="108" fill="none"/>
 <path d="M1130-30q-134 103-48 200t-7 139q-142 80-31 165t-49 140q-89 84 17 200" stroke="url(#village-water)" strokeWidth="83" fill="none"/>
 <path d="M1071 425q22-9 44-12M1055 460q30-8 57-11M1075 538q27-8 49-9" stroke="#d3f0e2" strokeWidth="4" fill="none" opacity=".7"/>
 {/* Main pedestrian road is scenic; the accessible phase route is a separate overlay. */}
 <path d="M65 560Q160 550 244 391T426 517Q527 568 615 361T795 522Q900 575 1015 350T1210 482Q1340 547 1470 282" fill="none" stroke="#a9815b" strokeWidth="45" strokeLinecap="round" opacity=".5"/>
 <path d="M65 560Q160 550 244 391T426 517Q527 568 615 361T795 522Q900 575 1015 350T1210 482Q1340 547 1470 282" fill="none" stroke="#ead1a2" strokeWidth="32" strokeLinecap="round"/>
 <path d="M1085 384 1190 440l-24 47-105-56Z" fill="#a87a55" stroke="#745c48" strokeWidth="5"/><path d="M1097 388l-22 49m42-38-22 49m43-37-22 49m43-37-22 49" stroke="#d7ad74" strokeWidth="4"/>
 <path d="M1450 286Q1435 205 1465 133" fill="none" stroke="#dcc39b" strokeWidth="23"/>
 {/* Open fields and garden pockets leave room for future optional locations. */}
 <path d="M265 675q90-32 174 5l-20 66H283Z" fill="#93b569" opacity=".6"/><path d="M570 80q48-18 126 2l-18 46H585Z" fill="#aec986" opacity=".5"/>
 {trees.map(([x,y],i)=><Tree key={i} x={x} y={y} s={.75+(i%4)*.1}/>)}
 {/* District landmarks follow the route: gate, post, garden, square, workshop, homes, trades, bridge and hall. */}
 <g transform="translate(125 506)"><path d="M-42-43v89m84-89v89M-48-43h96" stroke="#7b5745" strokeWidth="10"/><path d="M-41-55q41-23 82 0" fill="none" stroke="#c29a70" strokeWidth="9"/><circle cy="-61" r="9" fill="#e2bb70"/></g>
 <House x={285} y={340} roof="#7c8ca4" scale={.8}/>
 <g transform="translate(440 525)"><ellipse rx="87" ry="42" fill="#a6c58e"/>{[-57,-22,19,58].map((x,i)=><g key={i}><circle cx={x} cy={i%2?7:-9} r="12" fill={i%2?"#efb896":"#f2d88d"}/><path d={`M${x} 3v23`} stroke="#508257" strokeWidth="4"/></g>)}</g>
 <g transform="translate(602 344)"><circle cy="23" r="58" fill="#e0c995" stroke="#ac8d69" strokeWidth="7"/><path d="M0 5v-36m-32 42q32-34 64 0L0 27Z" fill="#83b9c9" stroke="#7899a0" strokeWidth="4"/></g>
 <House x={765} y={512} roof="#a56958" scale={1.04}/><g transform="translate(805 550)"><path d="M-17 0h34m-27 0-8 27h36L10 0" fill="#8d694a" stroke="#745039" strokeWidth="4"/><path d="M0 0v-24" stroke="#8f6c51" strokeWidth="4"/></g>
 <House x={916} y={310} roof="#8c6684" scale={1.12}/><House x={1160} y={493} roof="#b27c4f" scale={1.02}/>
 <g transform="translate(1360 454)"><path d="M-27 38v-118h54V38Z" fill="#e4c49e" stroke="#ad8c69" strokeWidth="4"/><path d="M-37-79 0-111l37 32Z" fill="#675d83"/><circle cy="-45" r="11" fill="#f7db9a"/></g>
 <House x={1480} y={256} roof="#9c6059" scale={1.25}/>
 {/* The library is present from the start as scenery, and later becomes discoverable. */}
 <g transform="translate(1453 102)"><ellipse cy="65" rx="95" ry="25" fill="#3c6853" opacity=".25"/><path d="M-80-18 0-59 80-18v76L0 91-80 58Z" fill="#e8d1a7" stroke="#ad8a69" strokeWidth="4"/><path d="M0 20 80-18v76L0 91Z" fill="#caa783"/><path d="M-96-23 0-90 96-23 0 17Z" fill="#526f9b" stroke="#445a7e" strokeWidth="5"/><path d="M-22 42v38L3 91V50Z" fill="#805d4b"/><path d="M20 39 53 24v35L20 75Z" fill="#ffe5aa"/><path d="M-23-20q11-6 23 0 12-6 23 0v26Q10 1 0 10-10 1-23 6Z" fill="#fff3d4" stroke="#a78055" strokeWidth="2"/><path d="M0-20v30" stroke="#a78055" strokeWidth="2"/></g>
 {/* Dormant side roads reserve space without exposing an unapproved stage. */}
 <path d="M402 530q-24 95-95 145M865 484q40 123 126 171M1305 444q92 131 166 171" fill="none" stroke="#dfc89f" strokeWidth="12" strokeLinecap="round" strokeDasharray="5 8" opacity=".7"/>
 </svg>}

