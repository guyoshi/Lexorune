// Decorative scene motifs change with the place, while lesson content and evidence remain unchanged.
const locations:Record<string,{sky:string;land:string;building:string;accent:string;motif:"gate"|"letter"|"garden"|"portrait"|"workshop"|"home"|"trade"|"bridge"|"tower"|"hall"}>={
 "village.identity":{sky:"#bde0dc",land:"#9fc58c",building:"#ddc7a1",accent:"#a46c53",motif:"gate"},
 "village.alphabet":{sky:"#c8dfef",land:"#abd095",building:"#ead0a2",accent:"#7189a4",motif:"letter"},
 "village.people":{sky:"#d1e5d4",land:"#89b984",building:"#f3d9ac",accent:"#cc837e",motif:"garden"},
 "village.description":{sky:"#f3d7b4",land:"#a8bb84",building:"#f1d0a6",accent:"#82689a",motif:"portrait"},
 "village.objects":{sky:"#d4d8df",land:"#9ebc8d",building:"#d7b694",accent:"#a3694d",motif:"workshop"},
 "village.home":{sky:"#d9d4eb",land:"#9bc092",building:"#eccbad",accent:"#a16b8c",motif:"home"},
 "village.ability":{sky:"#d8e6d3",land:"#88b797",building:"#dbbf9c",accent:"#b27c4f",motif:"trade"},
 "village.questions":{sky:"#b8dce2",land:"#a7c496",building:"#d8b68c",accent:"#568a9e",motif:"bridge"},
 "village.agreement":{sky:"#b8dce2",land:"#a7c496",building:"#d8b68c",accent:"#568a9e",motif:"bridge"},
 "village.presentforms":{sky:"#d3cee4",land:"#96b08c",building:"#ddc49e",accent:"#685e8c",motif:"tower"},
 "village.profile":{sky:"#f1d6b7",land:"#9ebc90",building:"#e7c99e",accent:"#9c625a",motif:"hall"}
};
export function VillageStageScene({phaseId,compact=false}:{phaseId:string;compact?:boolean}){
 const s=locations[phaseId];if(!s)return null;
 return <div style={{overflow:"hidden",borderRadius:14,margin:"8px 0",height:compact?90:148,background:s.sky}} aria-hidden="true">
 <svg viewBox="0 0 720 180" preserveAspectRatio="xMidYMid slice" style={{width:"100%",height:"100%",display:"block"}}>
 <rect width="720" height="180" fill={s.sky}/><path d="M0 105q125-52 250 0t250-4q115-43 220 0v79H0Z" fill={s.land}/><path d="M0 145q151-37 288 5t432-10" fill="none" stroke="#efdbb3" strokeWidth="25"/>
 <g opacity=".8"><path d="M55 115v35m-24-49q24-32 48 0" fill="none" stroke="#4e7a5a" strokeWidth="15" strokeLinecap="round"/><path d="M625 111v39m-27-50q27-38 55 0" fill="none" stroke="#4e7a5a" strokeWidth="17" strokeLinecap="round"/></g>
 <path d="M254 73 360 28 466 73v84H254Z" fill={s.building} stroke="#9b7a5e" strokeWidth="4"/><path d="M239 76 360 9 481 76Z" fill={s.accent} stroke="#766075" strokeWidth="4"/><path d="M336 109v48h48v-48q-24-25-48 0Z" fill="#806251"/><path d="M280 94h34v31h-34Zm126 0h34v31h-34Z" fill="#fbe6ae" stroke="#b48b62" strokeWidth="3"/>
 {s.motif==="gate"&&<path d="M125 95v75m90-75v75M115 95q55-59 110 0" fill="none" stroke="#8c624c" strokeWidth="11"/>}
 {s.motif==="letter"&&<g transform="translate(166 107)"><rect x="-32" y="-25" width="64" height="48" rx="4" fill="#fff5da" stroke="#876d64" strokeWidth="3"/><path d="m-31-23 31 25 31-25" fill="none" stroke="#876d64" strokeWidth="3"/></g>}
 {s.motif==="garden"&&[-1,0,1].map(n=><g key={n} transform={`translate(${165+n*34} 130)`}><path d="M0 0v29" stroke="#4a8456" strokeWidth="4"/><circle cy="-7" r="10" fill={n===0?"#f5d788":"#e69993"}/></g>)}
 {s.motif==="portrait"&&<g transform="translate(158 99)"><rect x="-25" y="-33" width="50" height="65" fill="#c99d68" stroke="#6b5576" strokeWidth="6"/><circle cy="-12" r="9" fill="#745d55"/><path d="M-16 20q16-31 32 0" fill="#745d55"/></g>}
 {s.motif==="workshop"&&<g transform="translate(156 124)"><path d="M-32 28h64v-34h-64Z" fill="#8f674b"/><path d="M-16-5 0-28 16-5M0-28v20" fill="none" stroke="#765345" strokeWidth="6"/></g>}
 {s.motif==="home"&&<g transform="translate(164 112)"><path d="M-31 25v-35L0-33l31 23v35Z" fill="#e8c99e" stroke="#8c6872" strokeWidth="4"/><path d="M-4 25v-23h15v23" fill="#866953"/></g>}
 {s.motif==="trade"&&<g transform="translate(164 108)"><path d="M-29 27h58v-29h-58Z" fill="#e2bb8a"/><path d="M-33-4 0-24 33-4Z" fill="#ae754e"/><path d="M-11 27v-19h22v19" fill="#80604e"/></g>}
 {s.motif==="bridge"&&<g><path d="M0 128q130-35 254 3" fill="none" stroke="#6fb1bf" strokeWidth="55"/><path d="M95 121q68-33 143 0" fill="none" stroke="#ab805a" strokeWidth="16"/><path d="M95 110q68-33 143 0" fill="none" stroke="#ddba89" strokeWidth="10"/></g>}
 {s.motif==="tower"&&<g transform="translate(163 98)"><path d="M-26 57v-101h52V57Z" fill="#ead1a8" stroke="#8d7b87" strokeWidth="4"/><path d="M-36-44 0-75l36 31Z" fill={s.accent}/><circle cy="-8" r="12" fill="#f4dc9e"/></g>}
 {s.motif==="hall"&&<g transform="translate(164 100)"><path d="M-38 50v-63h76v63Z" fill="#e7c399"/><path d="M-48-13 0-48 48-13Z" fill={s.accent}/><path d="M-12 50V9h24v41" fill="#8e6654"/></g>}
 </svg></div>;
}

