import {useEffect,useRef,useState} from "react";
import type {CSSProperties,PointerEvent as ReactPointerEvent} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {useBackLayer} from "./lib/use-back-history";
import {getAudioScene,setAudioScene,playSfx} from "./lib/sfx";
import type {SanctuaryNpcAdapter} from "./lib/sanctuary/npc-adapter";
import type {NpcState,NpcLocale,NpcContext} from "./lib/npc/model";
import {assetPath,cameraZoom,clampCamera,layoutUrl,parseLayout,spriteStyle,patrolRoute,patrolPosition} from "./lib/sanctuary/layout";
import type {Point,VillageLayout} from "./lib/sanctuary/layout";
import "./sanctuary-preview.css";
type Props={npc:SanctuaryNpcAdapter;worldTitle:string;target:NpcLocale;state:NpcState;onState:(s:NpcState)=>void;introSeen:boolean;onIntroSeen:()=>void;onExit:()=>void;advanced:boolean};
export function SanctuaryPreview({npc,worldTitle,target,state,onState,introSeen,onIntroSeen,onExit,advanced}:Props){
 const {cat,albumView,availableDialogues,commitDialogue,dialogueView,residentProfile}=npc;
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [layout,setLayout]=useState<VillageLayout|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[viewport,setViewport]=useState({width:1,height:1}),[center,setCenter]=useState<Point>({x:720,y:620}),[intro,setIntro]=useState(!introSeen),[arrived,setArrived]=useState(introSeen),[welcome,setWelcome]=useState(false),[menu,setMenu]=useState<"none"|"actions"|"profile"|"talk"|"album">("none"),[selected,setSelected]=useState(""),[exit,setExit]=useState(false);
 const root=useRef<HTMLDialogElement>(null),actorPoint=useRef<Point>({x:720,y:620}),stage=useRef<HTMLDivElement>(null),back=useRef<HTMLButtonElement>(null),drag=useRef<{id:number;x:number;y:number;center:Point}|null>(null),introTimer=useRef<ReturnType<typeof setTimeout>|null>(null),introFinished=useRef(introSeen);
 const ctx:NpcContext={adventureId:state.adventureId,locale:target,residents:["rabbit"],evidence:advanced?["island.greet","island.name","island.location","city.shopping","city.menu","forest.likes","village.description","mountains.story","village.people"]:["island.greet","island.name"],time:"day",knownItems:[]};
 const profile=residentProfile(cat,"rabbit",state,ctx),nodes=availableDialogues(cat,state,ctx,"rabbit"),view=dialogueView(cat,selected,state,ctx,locale),name=profile?.name??"";
 const zoom=layout?cameraZoom(layout.size,viewport):1;
 const camera=layout?clampCamera(center,layout.size,viewport,zoom):center;
 const relevant=nodes.some(n=>!state.seen.includes(n.id));
 useEffect(()=>{const previous=getAudioScene();setAudioScene("silent",true);return()=>setAudioScene(previous);},[]);
 useEffect(()=>{const c=new AbortController();let alive=true;setFailed(false);setLayout(null);void fetch(layoutUrl,{signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(parseLayout).then(async m=>{if(!m)throw Error();await Promise.all(Object.values(m.assets).map(async path=>{const img=new Image();img.src=assetPath(path)!;await img.decode();}));if(!alive)return;setLayout(m);setCenter(introFinished.current?m.spawn:{x:m.size.width/2,y:m.size.height*.28});}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;c.abort();};},[retry]);
 useEffect(()=>{const el=stage.current;if(!el)return;const observer=new ResizeObserver(()=>setViewport({width:Math.max(1,el.clientWidth),height:Math.max(1,el.clientHeight)}));observer.observe(el);return()=>observer.disconnect();},[]);
 function finishIntro(){if(introTimer.current)clearTimeout(introTimer.current);introTimer.current=null;if(introFinished.current)return;introFinished.current=true;setIntro(false);setArrived(true);if(layout)setCenter(layout.spawn);setWelcome(true);onIntroSeen();}
 useEffect(()=>{if(!layout||introFinished.current)return;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;if(reduced){finishIntro();return;}playSfx("worldDiscovery");const frame=requestAnimationFrame(()=>setCenter(layout.spawn));introTimer.current=setTimeout(finishIntro,2000);return()=>{cancelAnimationFrame(frame);if(introTimer.current)clearTimeout(introTimer.current);introTimer.current=null;};},[layout]);
 useEffect(()=>{const dialog=root.current;if(dialog&&!dialog.open)dialog.showModal();back.current?.focus();return()=>{if(dialog?.open)dialog.close();};},[]);
 function closeLayer(){if(exit){setExit(false);return false;}if(menu!=="none"){setMenu("none");setSelected("");return false;}if(welcome){setWelcome(false);return false;}if(intro){finishIntro();return false;}setExit(true);return false;}
 useBackLayer(1+(menu!=="none"||welcome?1:0)+(exit?1:0),closeLayer,80);

 function pointerDown(e:ReactPointerEvent<HTMLDivElement>){if(intro||welcome||menu!=="none"||exit||e.button!==0||(e.target as HTMLElement).closest("button"))return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,center:camera};e.currentTarget.setPointerCapture(e.pointerId);}
 function pointerMove(e:ReactPointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.id!==e.pointerId||!layout)return;setCenter(clampCamera({x:d.center.x-(e.clientX-d.x)/zoom,y:d.center.y-(e.clientY-d.y)/zoom},layout.size,viewport,zoom));}
 function move(dx:number,dy:number){if(layout)setCenter(clampCamera({x:camera.x+dx,y:camera.y+dy},layout.size,viewport,zoom));}
 function talk(){setSelected(nodes[0]?.id??"");setMenu("talk");}
 function confirm(kind:"confirm"|"choose",choiceId?:string){if(!view)return;onState(commitDialogue(cat,view.id,state,ctx,{kind,choiceId,expectedRevision:state.revision}));setSelected("");setMenu("none");}
 const style=layout?{width:layout.size.width,height:layout.size.height,transform:"translate("+ (viewport.width/2-camera.x*zoom)+"px,"+(viewport.height/2-camera.y*zoom)+"px) scale("+zoom+")",backgroundImage:'url("'+assetPath(layout.assets.ground)+'")'}:undefined;
 return <dialog ref={root} className="sanctuary-shell" aria-label={worldTitle} onCancel={e=>{e.preventDefault();closeLayer();}}>
  <div ref={stage} className="sanctuary-viewport" tabIndex={0} aria-label={l("Mapa da Lexovila. Use as setas para mover a câmera.","Lexoville map. Use arrow keys to move the camera.")} onKeyDown={e=>{if(e.target!==e.currentTarget||intro||menu!=="none"||welcome||exit)return;const d:Record<string,[number,number]>={ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]};if(d[e.key]){e.preventDefault();move(...d[e.key]);}}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
   {layout&&<div className={"sanctuary-world"+(intro?" sanctuary-travel":"")} style={style}>
    {layout.objects.map(o=>{const key=o.kind==="house"?"buildings":"nature",a=layout.atlas[key];return <div aria-hidden="true" key={o.id} className="sanctuary-object" style={{...spriteStyle(a,o.variant,assetPath(layout.assets[key])!),left:o.x-a.drawWidth/2,top:o.y-a.drawHeight,zIndex:Math.round(o.y)}}/>;})}
    {arrived&&profile&&<RabbitActor layout={layout} paused={welcome||menu!=="none"||exit} label={name+(relevant?l(", nova conversa",", new conversation"):"")} relevant={relevant} onSelect={()=>setMenu("actions")} positionRef={actorPoint}/>}
   </div>}
  </div>
  <button ref={back} className="sanctuary-back" aria-label={l("Voltar","Back")} onClick={()=>setExit(true)}><RuneIcon name="back"/></button>
  {!layout&&!failed&&<div className="sanctuary-loading" role="status">{l("Abrindo a vila…","Opening the village…")}</div>}
  {failed&&<div className="sanctuary-loading" role="alert">{l("Mapa indisponível.","Map unavailable.")}<button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Retry")}</button></div>}
  {layout&&intro&&<div className="sanctuary-intro"><h2>{worldTitle}</h2><button className="secondary" onClick={finishIntro}>{l("Pular","Skip")}</button></div>}
  {welcome&&<div className="sanctuary-panel"><img src="/mascot/lexo-head-128.webp" alt="Lexo" width="56" height="56"/><p>{l("Este é o nosso lar! Aos poucos, vamos reencontrar os nossos amigos.","This is our home! Little by little, we'll find our friends again.")}</p><button onClick={()=>setWelcome(false)}>{l("Continuar","Continue")}</button></div>}
  {arrived&&!intro&&!welcome&&<div className="sanctuary-accessible"><button aria-label={l("Encontrar morador","Find resident")} title={l("Encontrar morador","Find resident")} onClick={()=>{setCenter(actorPoint.current);setMenu("actions");}}><RuneIcon name="focus"/></button><button aria-label={l("Álbum de habitantes","Resident album")} onClick={()=>setMenu("album")}><RuneIcon name="book"/></button></div>}
  {menu!=="none"&&<div className="sanctuary-panel" role="region" aria-label={menu==="album"?l("Álbum","Album"):name}>
   {menu==="actions"&&<><h3>{name}</h3><div className="sanctuary-actions"><button aria-label={l("Informações","Information")} onClick={()=>setMenu("profile")}><RuneIcon name="info"/></button><button aria-label={l("Conversar","Talk")} onClick={talk}><RuneIcon name="chat"/></button></div></>}
   {menu==="profile"&&profile&&<><h3>{name}</h3><dl>{profile.fields.map(f=><div key={f.id}><dt>{f.label}</dt><dd>{f.value}{f.support&&<details><summary>?</summary>{f.support}</details>}</dd></div>)}</dl></>}
   {menu==="talk"&&<><h3>{name}</h3>{view?<><p lang={target}>{view.phrase}</p><details><summary>?</summary><p>{view.support}</p>{view.glossary.map(g=><p key={g.target}>{g.target} · {g.support}</p>)}</details>{view.choices.map(o=><button key={o.id} onClick={()=>confirm("choose",o.id)}>{o.label}</button>)}{!view.choices.length&&<button onClick={()=>confirm("confirm")}>{l("Continuar","Continue")}</button>}</>:<p>{l("Até logo!","See you!")}</p>}</>}
   {menu==="album"&&<><h3>{l("Habitantes","Residents")}</h3><div className="sanctuary-album">{albumView(cat,state,ctx).map(slot=>slot.unlocked?<button key={slot.slot} onClick={()=>setMenu("profile")}>{slot.name}</button>:<span key={slot.slot} aria-label={l("Habitante desconhecido","Unknown resident")+" "+slot.slot}>???</span>)}</div></>}
   <button className="secondary" onClick={()=>{setMenu("none");setSelected("");}}>{l("Fechar","Close")}</button>
  </div>}
  {exit&&<div className="sanctuary-confirm"><div role="alertdialog" aria-modal="true" aria-label={l("Sair da Lexovila?","Leave Lexoville?")}><h3>{l("Sair da Lexovila?","Leave Lexoville?")}</h3><button autoFocus onClick={()=>setExit(false)}>{l("Ficar","Stay")}</button><button className="secondary" onClick={onExit}>{l("Sair","Leave")}</button></div></div>}
 </dialog>;
}
function RabbitActor({layout,paused,label,relevant,onSelect,positionRef}:{layout:VillageLayout;paused:boolean;label:string;relevant:boolean;onSelect:()=>void;positionRef:{current:Point}}){
 const time=useRef(0),[pose,setPose]=useState(()=>patrolPosition([layout.spawn],0));
 useEffect(()=>{const route=patrolRoute(layout),mq=matchMedia("(prefers-reduced-motion: reduce)");let id:ReturnType<typeof setInterval>|undefined;
  const stop=()=>{if(id!==undefined)clearInterval(id);id=undefined;};
  const update=()=>{stop();if(paused||document.hidden||mq.matches||route.length<2)return;id=setInterval(()=>{time.current+=.12;const p=patrolPosition(route,time.current);positionRef.current={x:p.x,y:p.y};setPose(p);},120);};
  positionRef.current={x:pose.x,y:pose.y};update();document.addEventListener("visibilitychange",update);mq.addEventListener("change",update);
  return()=>{stop();document.removeEventListener("visibilitychange",update);mq.removeEventListener("change",update);};
 },[layout,paused]);
 const a=layout.atlas.rabbit,frame=paused?Math.floor(pose.frame/3)*a.columns:Math.floor(pose.frame/3)*a.columns+pose.frame%3;
 return <button type="button" className="sanctuary-resident" aria-label={label} onClick={onSelect} style={{...spriteStyle(a,frame,assetPath(layout.assets.rabbit)!),left:pose.x-a.drawWidth/2,top:pose.y-a.drawHeight,zIndex:Math.round(pose.y)+1} as CSSProperties}>{relevant&&<span className="sanctuary-bang" aria-hidden="true">!</span>}</button>;
}
