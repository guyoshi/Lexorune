import {useEffect,useMemo,useRef,useState} from "react";
import type {CSSProperties,PointerEvent as ReactPointerEvent} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {useBackLayer} from "./lib/use-back-history";
import {getAudioScene,setAudioScene,playSfx} from "./lib/sfx";
import type {SanctuaryNpcAdapter} from "./lib/sanctuary/npc-adapter";
import type {NpcState,NpcLocale,NpcContext,ResidentId} from "./lib/npc/model";
import {assetPath,cameraZoom,clampCamera,layoutUrl,parseLayout,spriteStyle,patrolRoute,patrolPosition,residentRoute} from "./lib/sanctuary/layout";
import type {Point,VillageLayout,VillageResident} from "./lib/sanctuary/layout";
import {ambientTint,localAmbient,meetingAnchor} from "./lib/sanctuary/ambient";
import type {TimeMode} from "./lib/sanctuary/ambient";
import "./sanctuary-preview.css";
type Props={npc:SanctuaryNpcAdapter;worldTitle:string;target:NpcLocale;state:NpcState;onState:(s:NpcState)=>void;introSeen:boolean;onIntroSeen:()=>void;onExit:()=>void;advanced:boolean;secondResident:boolean;timeMode:TimeMode;simulatedInterest:string;previewAll?:boolean};
export function SanctuaryPreview({npc,worldTitle,target,state,onState,introSeen,onIntroSeen,onExit,advanced,secondResident,timeMode,simulatedInterest,previewAll=false}:Props){
 const {cat,albumView,availableDialogues,commitDialogue,dialogueView,residentProfile,residentCompanionship,optionalScenes}=npc;
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [layout,setLayout]=useState<VillageLayout|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[viewport,setViewport]=useState({width:1,height:1}),[center,setCenter]=useState<Point>({x:720,y:620}),[intro,setIntro]=useState(!introSeen),[arrived,setArrived]=useState(introSeen),[welcome,setWelcome]=useState(false),[menu,setMenu]=useState<"none"|"actions"|"profile"|"talk"|"album">("none"),[selected,setSelected]=useState(""),[exit,setExit]=useState(false),[activeResident,setActiveResident]=useState<ResidentId>("rabbit"),[ambient,setAmbient]=useState(()=>localAmbient(timeMode));
 const panel=useRef<HTMLDivElement>(null),exitPanel=useRef<HTMLDivElement>(null),returnFocus=useRef<HTMLElement|null>(null),root=useRef<HTMLDialogElement>(null),actorPoint=useRef<Point>({x:720,y:620}),stage=useRef<HTMLDivElement>(null),back=useRef<HTMLButtonElement>(null),drag=useRef<{id:number;x:number;y:number;center:Point}|null>(null),introTimer=useRef<ReturnType<typeof setTimeout>|null>(null),introFinished=useRef(introSeen);
 const evidence=["island.greet","island.name",...(secondResident?["island.help","island.identify","village.people","village.ability","village.home","village.alphabet"]:[]),...(advanced?["island.location","city.shopping","city.menu","forest.likes","forest.routine","island.identify","village.description","mountains.story","village.people"]:[])];
 const ctx:NpcContext={adventureId:state.adventureId,locale:target,residents:(previewAll&&layout?layout.residents.map(r=>r.id):secondResident?["rabbit","dog"]:["rabbit"]) as ResidentId[],evidence,time:ambient,knownItems:secondResident?["morning","evening"]:[],personalisation:{consent:simulatedInterest!=="",leisureTopic:simulatedInterest}};
 const profile=residentProfile(cat,activeResident,state,ctx),nodes=availableDialogues(cat,state,ctx,activeResident),view=dialogueView(cat,selected,state,ctx,locale),name=profile?.name??"";
 const zoom=layout?cameraZoom(layout.size,viewport):1;
 const camera=layout?clampCamera(center,layout.size,viewport,zoom):center;
 const rabbitProfile=residentProfile(cat,"rabbit",state,ctx),relationship=residentCompanionship(cat,state,ctx),scenes=optionalScenes(cat,state,ctx);
 const newFor=(id:ResidentId)=>availableDialogues(cat,state,ctx,id).some(n=>n.kind!=="scene"&&!state.seen.includes(n.id));
 const localRelationship=(v:{pt:string;en:string;es:string})=>target.startsWith("es")?v.es:v.en;
 useEffect(()=>{const update=()=>setAmbient(localAmbient(timeMode));update();if(timeMode!=="auto")return;const timer=setInterval(update,60000);document.addEventListener("visibilitychange",update);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update);};},[timeMode]);
 useEffect(()=>{const previous=getAudioScene();setAudioScene("silent",true);return()=>setAudioScene(previous);},[]);
 useEffect(()=>{const c=new AbortController();let alive=true;setFailed(false);setLayout(null);void fetch(layoutUrl,{signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(parseLayout).then(async m=>{if(!m)throw Error();const sprites=previewAll?m.residents.map(r=>r.sprite):secondResident?[m.residents.find(r=>r.id==="dog")!.sprite]:[];await Promise.all([...Object.values(m.assets),...sprites].map(async path=>{const img=new Image();img.src=assetPath(path)!;await img.decode();}));if(!alive)return;setLayout(m);setCenter(introFinished.current?m.spawn:{x:m.size.width/2,y:m.size.height*.28});}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;c.abort();};},[retry,secondResident,previewAll]);
 useEffect(()=>{const el=stage.current;if(!el)return;const observer=new ResizeObserver(()=>setViewport({width:Math.max(1,el.clientWidth),height:Math.max(1,el.clientHeight)}));observer.observe(el);return()=>observer.disconnect();},[]);
 function finishIntro(){if(introTimer.current)clearTimeout(introTimer.current);introTimer.current=null;if(introFinished.current)return;introFinished.current=true;setIntro(false);setArrived(true);if(layout)setCenter(layout.spawn);setWelcome(true);onIntroSeen();}
 useEffect(()=>{if(!layout||introFinished.current)return;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;if(reduced){finishIntro();return;}playSfx("worldDiscovery");const frame=requestAnimationFrame(()=>setCenter(layout.spawn));introTimer.current=setTimeout(finishIntro,2000);return()=>{cancelAnimationFrame(frame);if(introTimer.current)clearTimeout(introTimer.current);introTimer.current=null;};},[layout]);
 useEffect(()=>{const dialog=root.current;if(dialog&&!dialog.open)dialog.showModal();back.current?.focus();return()=>{if(dialog?.open)dialog.close();};},[]);
 useEffect(()=>{const el=exit?exitPanel.current:menu!=="none"||welcome?panel.current:null;if(el){const current=document.activeElement;if(current instanceof HTMLElement&&!el.contains(current))returnFocus.current=current;el.querySelector<HTMLElement>("button,summary,[tabindex=\"0\"]")?.focus();}else if(!intro){const current=returnFocus.current;if(current?.isConnected&&!current.closest("[inert]"))current.focus();else back.current?.focus();returnFocus.current=null;}},[exit,menu,welcome,intro]);
 function closeLayer(){if(exit){setExit(false);return false;}if(menu!=="none"){setMenu("none");setSelected("");return false;}if(welcome){setWelcome(false);return false;}if(intro){finishIntro();return false;}setExit(true);return false;}
 useBackLayer(1+(menu!=="none"||welcome?1:0)+(exit?1:0),closeLayer,80);

 function pointerDown(e:ReactPointerEvent<HTMLDivElement>){if(intro||welcome||menu!=="none"||exit||e.button!==0||(e.target as HTMLElement).closest("button"))return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,center:camera};e.currentTarget.setPointerCapture(e.pointerId);}
 function pointerMove(e:ReactPointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.id!==e.pointerId||!layout)return;setCenter(clampCamera({x:d.center.x-(e.clientX-d.x)/zoom,y:d.center.y-(e.clientY-d.y)/zoom},layout.size,viewport,zoom));}
 function move(dx:number,dy:number){if(layout)setCenter(clampCamera({x:camera.x+dx,y:camera.y+dy},layout.size,viewport,zoom));}
 function chooseResident(id:ResidentId){setActiveResident(id);setSelected("");setMenu("actions");}
 function talk(){const n=nodes.find(x=>!state.seen.includes(x.id)&&x.kind!=="scene")??nodes.find(x=>x.kind!=="scene");setSelected(n?.id??"");setMenu("talk");}
 function openScene(id:string){const n=scenes.find(x=>x.id===id);if(!n||!layout)return;setActiveResident(n.resident);setSelected(id);setCenter(meetingAnchor(layout));setMenu("talk");}
 function confirm(kind:"confirm"|"choose",choiceId?:string){if(!view)return;onState(commitDialogue(cat,view.id,state,ctx,{kind,choiceId,expectedRevision:state.revision}));setSelected("");setMenu("none");}
 const style=layout?{width:layout.size.width,height:layout.size.height,transform:"translate("+ (viewport.width/2-camera.x*zoom)+"px,"+(viewport.height/2-camera.y*zoom)+"px) scale("+zoom+")",backgroundImage:'url("'+assetPath(layout.assets.ground)+'")'}:undefined;
 return <dialog ref={root} className="sanctuary-shell" aria-label={worldTitle} onCancel={e=>{e.preventDefault();closeLayer();}}>
  <div ref={stage} className="sanctuary-viewport" data-ambient={ambient} inert={exit||menu!=="none"||welcome||intro} tabIndex={0} aria-label={l("Mapa da Lexovila. Use as setas para mover a câmera.","Lexoville map. Use arrow keys to move the camera.")} onKeyDown={e=>{if(e.target!==e.currentTarget||intro||menu!=="none"||welcome||exit)return;const d:Record<string,[number,number]>={ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]};if(d[e.key]){e.preventDefault();move(...d[e.key]);}}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}>
   {layout&&<div className={"sanctuary-world"+(intro?" sanctuary-travel":"")} style={style}>
    {layout.objects.map(o=>{const key=o.kind==="house"?"buildings":"nature",a=layout.atlas[key],resident=layout.residents.find(r=>r.home===o.id);return <div aria-hidden="true" key={o.id} className="sanctuary-object" style={{...(o.sideBench?{width:64,height:64,backgroundImage:'url("'+assetPath(layout.assets.benchSide)+'")',backgroundSize:"64px 64px"}:spriteStyle(a,o.variant,assetPath(layout.assets[key])!)),left:o.x-(o.sideBench?32:a.drawWidth/2),top:o.y-(o.sideBench?64:a.drawHeight),zIndex:Math.round(o.y),transform:o.mirror?"scaleX(-1)":undefined}}>{o.kind==="house"&&previewAll&&resident&&<span className="sanctuary-house-accent" style={{backgroundColor:o.accent,backgroundImage:'url("'+assetPath(resident.sprite)+'")'}}/>}</div>;})}
    {arrived&&rabbitProfile&&<RabbitActor layout={layout} paused={welcome||menu!=="none"||exit} label={rabbitProfile.name+(newFor("rabbit")?l(", nova conversa",", new conversation"):"")} relevant={newFor("rabbit")} onSelect={()=>chooseResident("rabbit")} positionRef={actorPoint}/>}
    {arrived&&(previewAll?layout.residents.filter(r=>r.id!=="rabbit"):secondResident?layout.residents.filter(r=>r.id==="dog"):[]).map(r=>{const id=r.id as ResidentId,p=residentProfile(cat,id,state,ctx);return p&&<ResidentActor key={r.id} layout={layout} resident={r} paused={welcome||menu!=="none"||exit} label={p.name+(newFor(id)?l(", nova conversa",", new conversation"):"")} relevant={newFor(id)} onSelect={()=>chooseResident(id)}/>;})}
    {arrived&&scenes.length>0&&<button className="sanctuary-meeting" aria-label={l("Encontro entre moradores","Resident encounter")} onClick={()=>openScene(scenes[0].id)} style={{left:meetingAnchor(layout).x,top:meetingAnchor(layout).y-70,zIndex:3000}}><RuneIcon name="chat"/></button>}
   </div>}
   <div className="sanctuary-ambient" aria-hidden="true" style={{backgroundColor:ambientTint[ambient]}}/>
  </div>
  <button ref={back} inert={exit||menu!=="none"||welcome} className="sanctuary-back" aria-label={l("Voltar","Back")} onClick={()=>setExit(true)}><RuneIcon name="back"/></button>
  {!layout&&!failed&&<div className="sanctuary-loading" role="status">{l("Abrindo a vila…","Opening the village…")}</div>}
  {failed&&<div className="sanctuary-loading" inert={exit} role="alert">{l("Mapa indisponível.","Map unavailable.")}<button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Retry")}</button></div>}
  {layout&&intro&&<div className="sanctuary-intro" inert={exit}><h2>{worldTitle}</h2><button className="secondary" onClick={finishIntro}>{l("Pular","Skip")}</button></div>}
  {welcome&&<div ref={panel} inert={exit} className="sanctuary-panel"><img src="/mascot/lexo-head-128.webp" alt="Lexo" width="56" height="56"/><p>{l("Este é o nosso lar! Aos poucos, vamos reencontrar os nossos amigos.","This is our home! Little by little, we'll find our friends again.")}</p><button onClick={()=>setWelcome(false)}>{l("Continuar","Continue")}</button></div>}
  {arrived&&!intro&&!welcome&&<div className="sanctuary-accessible" inert={exit||menu!=="none"}><button aria-label={l("Encontrar morador","Find resident")} title={l("Encontrar morador","Find resident")} onClick={()=>{setCenter(actorPoint.current);chooseResident("rabbit");}}><RuneIcon name="focus"/></button><button aria-label={l("Álbum de habitantes","Resident album")} onClick={()=>setMenu("album")}><RuneIcon name="book"/></button></div>}
  {menu!=="none"&&<div ref={panel} inert={exit} className="sanctuary-panel" role="region" aria-label={menu==="album"?l("Álbum","Album"):name}>
   {menu==="actions"&&<><h3>{name}</h3><div className="sanctuary-actions"><button aria-label={l("Informações","Information")} onClick={()=>setMenu("profile")}><RuneIcon name="info"/></button><button aria-label={l("Conversar","Talk")} onClick={talk}><RuneIcon name="chat"/></button></div></>}
   {menu==="profile"&&profile&&<><h3>{name}</h3>{relationship&&relationship.residents.some(id=>id===activeResident)&&<p className="sanctuary-relationship">{relationship.names.filter(x=>x!==name).join(", ")} · {localRelationship(relationship.relationship)}{relationship.activity&&<> · {localRelationship(relationship.activity)}</>}</p>}<dl>{profile.fields.map(f=><div key={f.id}><dt>{f.label}</dt><dd>{f.value}{f.support&&<details><summary>?</summary>{f.support}</details>}</dd></div>)}</dl><button onClick={talk}>{l("Conversar","Talk")}</button></>}
   {menu==="talk"&&<><h3>{name}</h3>{view?<><p lang={target} className="sanctuary-spoken-line">{view.phrase}</p><details><summary>?</summary><p className="sanctuary-spoken-line">{view.support}</p>{view.glossary.map(g=><p key={g.target}>{g.target} · {g.support}</p>)}</details>{view.choices.map(o=><button key={o.id} onClick={()=>confirm("choose",o.id)}>{o.label}</button>)}{!view.choices.length&&<button onClick={()=>confirm("confirm")}>{l("Continuar","Continue")}</button>}</>:<p>{l("Até logo!","See you!")}</p>}</>}
   {menu==="album"&&<><h3>{l("Habitantes","Residents")}</h3><div className="sanctuary-album">{albumView(cat,state,ctx).map(slot=>slot.unlocked?<button key={slot.slot} onClick={()=>{setActiveResident(slot.resident);setMenu("profile");}}>{slot.name}</button>:<span key={slot.slot} aria-label={l("Habitante desconhecido","Unknown resident")+" "+slot.slot}>???</span>)}</div>{scenes.length>0&&<button onClick={()=>openScene(scenes[0].id)}>{l("Encontro entre moradores","Resident encounter")}</button>}</>}
   <button className="secondary" onClick={()=>{setMenu("none");setSelected("");}}>{l("Fechar","Close")}</button>
  </div>}
  {exit&&<div className="sanctuary-confirm"><div ref={exitPanel} role="alertdialog" aria-modal="true" aria-label={l("Sair da Lexovila?","Leave Lexoville?")}><h3>{l("Sair da Lexovila?","Leave Lexoville?")}</h3><button autoFocus onClick={()=>setExit(false)}>{l("Ficar","Stay")}</button><button className="secondary" onClick={onExit}>{l("Sair","Leave")}</button></div></div>}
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
function ResidentActor({layout,resident,paused,label,relevant,onSelect}:{layout:VillageLayout;resident:VillageResident;paused:boolean;label:string;relevant:boolean;onSelect:()=>void}){
 const route=useMemo(()=>residentRoute(layout,resident),[layout,resident]),time=useRef(0),[pose,setPose]=useState(()=>patrolPosition(route,0));
 useEffect(()=>{const mq=matchMedia("(prefers-reduced-motion: reduce)");let id:ReturnType<typeof setInterval>|undefined;
  const stop=()=>{if(id!==undefined)clearInterval(id);id=undefined;};
  const update=()=>{stop();if(paused||document.hidden||mq.matches||route.length<2)return;id=setInterval(()=>{time.current+=.12;setPose(patrolPosition(route,time.current));},120);};
  update();document.addEventListener("visibilitychange",update);mq.addEventListener("change",update);
  return()=>{stop();document.removeEventListener("visibilitychange",update);mq.removeEventListener("change",update);};
 },[layout,paused,resident]);
 const a=layout.atlas.resident,frame=paused?Math.floor(pose.frame/3)*a.columns:pose.frame;
 return <button type="button" className="sanctuary-resident" aria-label={label} onClick={onSelect} style={{...spriteStyle(a,frame,assetPath(resident.sprite)!),left:pose.x-a.drawWidth/2,top:pose.y-a.drawHeight,zIndex:Math.round(pose.y)+1} as CSSProperties}>{relevant&&<span className="sanctuary-bang" aria-hidden="true">!</span>}</button>;
}

