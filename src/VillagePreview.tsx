import {useState} from "react";
import {villageRoute,villageExamples,villageEligible,villageSpaces} from "./lib/village-preview";
import type {VillageLocale} from "./lib/village-preview";
import {playSfx} from "./lib/sfx";
import {useUi} from "./lib/i18n";
import "./village-preview.css";

function Cottage({x,y,roof="#a75b5d",scale=1}:{x:number;y:number;roof?:string;scale?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}><ellipse cx="0" cy="24" rx="33" ry="12" fill="#466f50" opacity=".25"/><path d="M-25 -8 L0 -24 27 -9 27 19 0 34 -25 18Z" fill="#f3d9ac"/><path d="M0 5 27 -9 27 19 0 34Z" fill="#c69a72"/><path d="M-32 -9 0 -33 34 -10 0 8Z" fill={roof}/><path d="M0 -33 34 -10 0 8Z" fill="#633e50" opacity=".25"/><path d="M-9 12v15l12 7V19Z" fill="#765748"/><path d="M9 8l10 -6v10l-10 6Z" fill="#f9da8e"/></g>;
}
function Tree({x,y,scale=1}:{x:number;y:number;scale?:number}){return <g transform={`translate(${x} ${y}) scale(${scale})`}><ellipse cy="15" rx="13" ry="6" fill="#426d52" opacity=".35"/><path d="M-3 -5h6v22h-6Z" fill="#805d43"/><circle cy="-12" r="15" fill="#477c58"/><circle cx="-7" cy="-17" r="10" fill="#6ba66c"/><circle cx="7" cy="-9" r="9" fill="#548f60"/></g>}
function VillageLandscape(){return <svg viewBox="0 0 1000 560" className="village-landscape" aria-hidden="true">
 <defs><linearGradient id="village-grass" x2="0" y2="1"><stop stopColor="#b8d993"/><stop offset="1" stopColor="#7cb281"/></linearGradient><linearGradient id="village-water" x2="1" y2="1"><stop stopColor="#8fd3de"/><stop offset="1" stopColor="#539eae"/></linearGradient></defs>
 <rect width="1000" height="560" fill="url(#village-grass)"/><path d="M0 95Q100 30 220 70T420 66T620 56T820 70T1000 20V0H0Z" fill="#769e7f"/>
 <path d="M0 440Q170 345 345 414T600 445T1000 338V560H0Z" fill="#8bb67c"/>
 <path d="M730 -20Q585 70 714 154T752 285T818 390T905 580" fill="none" stroke="#ddedc3" strokeWidth="75"/><path d="M730 -20Q585 70 714 154T752 285T818 390T905 580" fill="none" stroke="url(#village-water)" strokeWidth="60"/>
 <path d="M50 432Q150 380 200 308T310 381T410 286T500 386T600 274T690 370T790 272T855 370T910 213" fill="none" stroke="#c4a676" strokeWidth="28" strokeLinecap="round"/><path d="M50 432Q150 380 200 308T310 381T410 286T500 386T600 274T690 370T790 272T855 370T910 213" fill="none" stroke="#f1deb2" strokeWidth="18" strokeLinecap="round"/>
 <path d="M910 213Q860 190 870 90" fill="none" stroke="#d7bb8c" strokeWidth="13" strokeLinecap="round"/>
 <path d="M708 280l65-27 13 29-65 27Z" fill="#ac8061" stroke="#785c4c" strokeWidth="4"/>
 {[[125,320],[220,254],[282,315],[365,224],[466,335],[562,217],[656,319],[834,263],[925,170]].map(([x,y],i)=><Cottage key={i} x={x} y={y} scale={i===8?1.35:1} roof={["#a85e60","#6d859e","#b77b4a"][i%3]}/>)}
 {[[35,55],[75,100],[130,145],[310,100],[340,120],[415,65],[520,100],[560,132],[620,60],[920,460],[970,400],[810,490],[570,500],[380,488],[185,480],[45,470],[85,250],[510,180],[955,90],[805,75]].map(([x,y],i)=><Tree key={i} x={x} y={y} scale={1+i%3*.15}/>)}
 <g transform="translate(870 77)"><ellipse cy="44" rx="66" ry="22" fill="#496d53" opacity=".28"/><path d="M-55 -4 0 -34 55 -4V38L0 65-55 38Z" fill="#f3dcab"/><path d="M0 23 55 -4V38L0 65Z" fill="#c9a477"/><path d="M-64 -7 0 -54 64 -7 0 25Z" fill="#536f9c"/><path d="M-20 27v25L0 65V38Z" fill="#765748"/><path d="M15 27l20-11v18L15 45Z" fill="#f7d17e"/><g transform="translate(0 -8)"><path d="M-17 -9Q-8 -13 0 -5 8 -13 17 -9V5Q8 1 0 9-8 1-17 5Z" fill="#fff1d2" stroke="#b48b52" strokeWidth="2"/><path d="M0 -5V9" stroke="#b48b52" strokeWidth="2"/></g></g>
 <g transform="translate(230 207)"><path d="M-18 -14v28M18 -14v28M-18 -13h36" stroke="#8b6747" strokeWidth="3"/><path d="M-15 -13l8 13 8-13 8 13 7-13" fill="#b77462"/></g>
 <g transform="translate(640 179)"><path d="M-22 8Q0 -17 22 8L0 20Z" fill="#bd946d"/><ellipse cy="7" rx="22" ry="8" fill="#8bcfda"/><path d="M0 5V-12" stroke="#f0f7df" strokeWidth="3"/></g>
 <g transform="translate(150 467)"><path d="M0 14v-25M-12 -11h24v10h-24Z" fill="#956c49" stroke="#e5c597" strokeWidth="2"/></g>
 <g transform="translate(560 469)"><path d="M-12 0h24l-4 14H-8Z" fill="#b77657"/><path d="M0 0v-18M0 -9l-12-9M0 -9l12-9" stroke="#527c50" strokeWidth="3"/><circle cy="-20" r="5" fill="#f1d77d"/><circle cx="-12" cy="-19" r="5" fill="#d78a99"/><circle cx="12" cy="-19" r="5" fill="#f5bf7c"/></g>
 </svg>}

function LibraryInterior(){return <svg className="village-library-interior" viewBox="0 0 800 360" role="img" aria-label="Library interior / Interior da biblioteca">
 <rect width="800" height="360" fill="#ecd7b5"/><path d="M0 260h800v100H0Z" fill="#b68e68"/><path d="M0 260 400 360 800 260" fill="none" stroke="#947453" strokeWidth="3"/>
 { [55,565].map(x=><g key={x} transform={`translate(${x} 60)`}><rect width="180" height="200" rx="4" fill="#876449"/><rect x="10" y="12" width="160" height="174" fill="#c8a47a"/>{[65,125,185].map(y=><path key={y} d={`M10 ${y}h160`} stroke="#876449" strokeWidth="8"/>)}</g>)}
 <path d="M315 55Q400 -20 485 55v140H315Z" fill="#f9e3a9" stroke="#9e7954" strokeWidth="10"/><path d="M400 28v167M320 120h160" stroke="#9e7954" strokeWidth="7"/>
 <ellipse cx="400" cy="298" rx="170" ry="35" fill="#967b9e"/><ellipse cx="400" cy="270" rx="100" ry="23" fill="#795941"/><path d="M328 268v48M472 268v48" stroke="#795941" strokeWidth="12"/><ellipse cx="400" cy="257" rx="108" ry="25" fill="#d6af7d"/>
 <path d="M350 244h100" stroke="#e5c99c" strokeWidth="3"/>
 </svg>}

export function VillagePreview(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [target,setTarget]=useState<VillageLocale>("en-GB"),[done,setDone]=useState<string[]>([]),[revealed,setRevealed]=useState<string[]>([]),[selected,setSelected]=useState(""),[pack,setPack]=useState(true),[cursor,setCursor]=useState(0),[show,setShow]=useState(false),[answer,setAnswer]=useState(""),[feedback,setFeedback]=useState("");
 const route=villageRoute(target),phase=route.find(p=>p.id===selected),examples=phase?villageExamples(phase,target):[],example=examples[cursor],next=route.find(p=>!done.includes(p.id));
 const extra=villageSpaces.find(p=>p.id===selected),library=extra?.kind==="library";
 function reset(){setDone([]);setRevealed([]);setSelected("");setCursor(0);setShow(false);setAnswer("");setFeedback("");}
 function open(id:string){setSelected(id);setCursor(0);setShow(false);setAnswer("");setFeedback("");}
 function discover(id:string){if(!revealed.includes(id)){setRevealed(a=>[...a,id]);playSfx("discovery");}else open(id);}
 function speak(){if(!example||typeof speechSynthesis==="undefined")return;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()===target.toLowerCase());if(!voice){setFeedback(l("Voz regional indisponível neste aparelho.","Regional voice unavailable on this device."));return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(example.target);u.lang=target;u.voice=voice;speechSynthesis.speak(u);}
 function normal(s:string){return s.trim().toLocaleLowerCase().replace(/[.!?¡¿]/g,"").replace(/[’]/g,"'").replace(/\s+/g," ");}
 const eligible=villageSpaces.filter(p=>villageEligible(p.parent,done,pack));
 const nextSecret=eligible.find(p=>!revealed.includes(p.id));
 return <section className="village-preview"><h3>{l("Mundo 2 · Vila das Conexões","World 2 · Village of Connections")}</h3><p className="hint">{l("Prévia editorial do Studio. Nenhum resultado é salvo ou libera a jornada real.","Studio editorial preview. Results are not saved and cannot unlock the real journey.")}</p>
 <div className="village-lab-controls"><label>{l("Variante","Variety")} <select value={target} onChange={e=>{setTarget(e.target.value as VillageLocale);reset();}}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label><label><input type="checkbox" checked={pack} onChange={e=>{setPack(e.target.checked);setSelected("");}}/> {l("Simular pack válido","Simulate valid pack")}</label><button type="button" className="secondary" onClick={reset}>{l("Reiniciar prévia","Reset preview")}</button></div>
 {selected?<div className="village-room"><button type="button" className="secondary" onClick={()=>setSelected("")}>{l("Voltar ao mapa","Back to map")}</button>
 {library?<><h3>{l("Biblioteca da Vila","Village Library")}</h3><LibraryInterior/><p>{l("As estantes estão preparadas. Ainda não há livros disponíveis.","The shelves are ready. No books are available yet.")}</p></>:extra?<><h3>{l("Descoberta opcional","Optional discovery")}</h3><p>{l("Espaço reservado para conteúdo autoral. Nenhuma atividade publicada.","Space reserved for authored content. No published activity.")}</p></>:phase&&example?<><h3>{l(...phase.name)}</h3><p>{l(...example.context)}</p><p>{l("Modelo","Model")}: {example.target}</p><button className="secondary" type="button" onClick={speak}>{l("Ouvir","Listen")}</button><p>{locale==="en-GB"&&target.startsWith("en")?example.target:example.pt}</p>
 {!show?<button type="button" onClick={()=>setShow(true)}>{l("Praticar","Practise")}</button>:<><label>{l("Escreva a expressão após estudar.","Write the expression after studying.")}<input value={answer} onChange={e=>setAnswer(e.target.value)}/></label><button type="button" onClick={()=>setFeedback(normal(answer)===normal(example.target)?l("Coincide com o modelo.","Matches the model."):l("Compare com o modelo e tente novamente.","Compare with the model and try again."))}>{l("Conferir","Check")}</button></>}
 {feedback&&<p role="status">{feedback}</p>}{cursor+1<examples.length?<button className="secondary" type="button" onClick={()=>{setCursor(n=>n+1);setShow(false);setAnswer("");setFeedback("");}}>{l("Próximo exemplo","Next example")}</button>:<button type="button" className="secondary" onClick={()=>{setDone(a=>a.includes(phase.id)?a:[...a,phase.id]);setSelected("");}}>{l("Simular aprovação da fase (Studio)","Simulate stage approval (Studio)")}</button>}</>:null}</div>:
 <><div className="village-map-scroll"><div className="village-map"><VillageLandscape/><svg className="village-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{revealed.map(id=>{const s=eligible.find(x=>x.id===id),p=route.find(x=>x.id===s?.parent);return s&&p?<line key={id} x1={p.xy[0]} y1={p.xy[1]} x2={s.xy[0]} y2={s.xy[1]} stroke="#fff1c4" strokeWidth=".8" strokeDasharray="1 1"/>:null;})}</svg>
 {route.filter(p=>done.includes(p.id)||p.id===next?.id).map((p)=><button type="button" key={p.id} disabled={!pack} className={"village-node "+(done.includes(p.id)?"done":"")} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-label={l(...p.name)} title={l(...p.name)} onClick={()=>open(p.id)}>{done.includes(p.id)?"✓":route.indexOf(p)+1}</button>)}
 {eligible.filter(p=>revealed.includes(p.id)||p.id===nextSecret?.id).map(p=><button type="button" className={"village-node village-secret "+(revealed.includes(p.id)?"revealed":"")} key={p.id} style={{left:p.xy[0]+"%",top:p.xy[1]+"%"}} aria-label={revealed.includes(p.id)?p.kind==="library"?l("Biblioteca","Library"):l("Descoberta","Discovery"):l("Detalhe do cenário","Scenery detail")} onClick={()=>discover(p.id)}>{revealed.includes(p.id)?p.kind==="library"?"▤":"✧":"✦"}</button>)}
 </div></div><p>{next?l(...next.name):l("Percurso simulado concluído.","Simulated route completed.")}</p>{!pack&&<p role="status">{l("Pack inválido: percurso bloqueado.","Invalid pack: route locked.")}</p>}</>}
 </section>;
}
