import {CumulativeConversation} from "./CumulativeConversation";
import {cumulativeConversationChoices} from "./lib/worlds/island/reference-dialogues";
import {speechBlip} from "./lib/speech-blip";
import {FeedbackDot} from "./FeedbackSheet";
import {Fragment,useEffect,useMemo,useRef,useState} from "react";
import type {CSSProperties,PointerEvent as ReactPointerEvent} from "react";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {useBackLayer} from "./lib/use-back-history";
import {getAudioScene,setAudioScene,playSfx} from "./lib/sfx";
import type {SanctuaryNpcAdapter} from "./lib/sanctuary/npc-adapter";
import type {NpcState,NpcLocale,NpcContext,ResidentId} from "./lib/npc/model";
import {assetPath,cameraZoom,clampCamera,layoutUrl,parseLayout,spriteStyle,facadeLots,patrolPosition,residentRoute,routePhase,visibleLayout} from "./lib/sanctuary/layout";
import type {Atlas,Point,VillageLayout,VillageResident} from "./lib/sanctuary/layout";
import {ambientTint,localAmbient,meetingAnchor,weatherAt} from "./lib/sanctuary/ambient";
import {perfLite} from "./lib/performance";
import type {TimeMode} from "./lib/sanctuary/ambient";
import "./sanctuary-preview.css";
import {reducedMotion} from "./lib/performance";
type Props={npc:SanctuaryNpcAdapter;worldTitle:string;target:NpcLocale;state:NpcState;onState:(s:NpcState)=>void;introSeen:boolean;onIntroSeen:()=>void;onExit:()=>void;advanced:boolean;secondResident:boolean;timeMode:TimeMode;simulatedInterest:string;previewAll?:boolean;liveContext?:Omit<NpcContext,"time">;liveCommit?:(id:string,choiceId?:string)=>Promise<boolean>};
export function SanctuaryPreview({npc,worldTitle,target,state,onState,introSeen,onIntroSeen,onExit,advanced,secondResident,timeMode,simulatedInterest,previewAll=false,liveContext,liveCommit}:Props){
 const {cat,albumView,availableDialogues,commitDialogue,dialogueView,residentProfile,residentCompanionship,optionalScenes}=npc;
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const lite=useMemo(perfLite,[]);
 const [clock,setClock]=useState(()=>new Date());useEffect(()=>{const t=setInterval(()=>setClock(new Date()),20000);return()=>clearInterval(t);},[]);
 const rain=!lite&&weatherAt(clock)==="rain",drops=useMemo(()=>Array.from({length:typeof innerWidth==="number"&&innerWidth<700?22:42},(_,k)=>({k,x:(k*37+11)%100,d:-((k*13)%10)/10*1.1,s:.75+((k*7)%5)/10})),[]);
 const [layout,setLayout]=useState<VillageLayout|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[viewport,setViewport]=useState({width:1,height:1}),[center,setCenter]=useState<Point>({x:720,y:620}),[intro,setIntro]=useState(!introSeen),[arrived,setArrived]=useState(introSeen),[welcome,setWelcome]=useState(false),[menu,setMenu]=useState<"none"|"actions"|"profile"|"talk"|"album"|"practice">("none"),[selected,setSelected]=useState(""),[exit,setExit]=useState(false),[picked,setPicked]=useState<ResidentId|null>(null),[activeResident,setActiveResident]=useState<ResidentId>("rabbit"),[ambient,setAmbient]=useState(()=>localAmbient(timeMode));
 const panel=useRef<HTMLDivElement>(null),exitPanel=useRef<HTMLDivElement>(null),returnFocus=useRef<HTMLElement|null>(null),root=useRef<HTMLDialogElement>(null),actorPoint=useRef<Point>({x:720,y:620}),stage=useRef<HTMLDivElement>(null),back=useRef<HTMLButtonElement>(null),drag=useRef<{id:number;x:number;y:number;center:Point}|null>(null),introTimer=useRef<ReturnType<typeof setTimeout>|null>(null),introFinished=useRef(introSeen);
 const evidence=["island.greet","island.name",...(secondResident?["island.help","island.identify","village.people","village.ability","village.home","village.alphabet"]:[]),...(advanced?["island.location","city.shopping","city.menu","forest.likes","forest.routine","island.identify","village.description","mountains.story","village.people"]:[])];
 const ctx:NpcContext=liveContext?{...liveContext,time:ambient}:{adventureId:state.adventureId,locale:target,residents:(previewAll&&layout?layout.residents.map(r=>r.id):secondResident?["rabbit","dog"]:["rabbit"]) as ResidentId[],evidence,time:ambient,knownItems:secondResident?["morning","evening"]:[],personalisation:{consent:simulatedInterest!=="",leisureTopic:simulatedInterest}};
 const practiceKnown=ctx.knownItems??[],canPractice=cumulativeConversationChoices(target,new Set(practiceKnown),ctx.evidence).length>0;
 const profile=residentProfile(cat,activeResident,state,ctx),nodes=availableDialogues(cat,state,ctx,activeResident),view=dialogueView(cat,selected,state,ctx,locale),name=profile?.name??"";
 const baseZoom=layout?cameraZoom(layout.size,viewport):1,minZoom=layout?Math.min(baseZoom,viewport.width/layout.size.width,viewport.height/layout.size.height)*.98:.1,[userZoom,setUserZoom]=useState<number|null>(null),[gesture,setGesture]=useState(false),pointers=useRef(new Map<number,Point>()),pinch=useRef<{dist:number;zoom:number}|null>(null),zoom=Math.min(baseZoom*2.4,Math.max(minZoom,userZoom??baseZoom));
 const presentKey=ctx.residents.join(","),world=useMemo(()=>layout?visibleLayout(layout,ctx.residents):null,[layout,presentKey]);
 const housesNow=world?world.objects.filter(o=>o.kind==="house").length:0,housesBefore=useRef(0);
 useEffect(()=>{if(housesBefore.current&&housesNow>housesBefore.current&&arrived)playSfx("lxHouse");housesBefore.current=housesNow;},[housesNow,arrived]);
 const camera=layout?clampCamera(center,layout.size,viewport,zoom):center;
 function introTarget(m:VillageLayout):Point{const r=m.residents.find(x=>x.id===(ctx.residents[0]??"rabbit"))??m.residents[0],h=m.objects.find(o=>o.id===r?.home);return h?.door?{x:h.door.x,y:h.door.y+70}:m.spawn;}
 const farOut=zoom<baseZoom*.55,halfW=viewport.width/zoom/2+280,halfH=viewport.height/zoom/2+320;
 const inView=(x:number,y:number)=>intro||(Math.abs(x-camera.x)<halfW&&Math.abs(y-camera.y)<halfH);
 const rabbitProfile=residentProfile(cat,"rabbit",state,ctx),relationship=residentCompanionship(cat,state,ctx),scenes=optionalScenes(cat,state,ctx);
 const newFor=(id:ResidentId)=>availableDialogues(cat,state,ctx,id).some(n=>n.kind!=="scene"&&!state.seen.includes(n.id));
 const localRelationship=(v:{pt:string;en:string;es:string})=>target.startsWith("es")?v.es:v.en;
 useEffect(()=>{const update=()=>setAmbient(localAmbient(timeMode));update();if(timeMode!=="auto")return;const timer=setInterval(update,60000);document.addEventListener("visibilitychange",update);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update);};},[timeMode]);
 useEffect(()=>{const previous=getAudioScene();setAudioScene("silent",true);return()=>setAudioScene(previous);},[]);
 useEffect(()=>{const c=new AbortController();let alive=true;setFailed(false);setLayout(null);void fetch(layoutUrl,{signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(parseLayout).then(async m=>{if(!m)throw Error();const sprites=previewAll?m.residents.map(r=>r.sprite):secondResident?[m.residents.find(r=>r.id==="dog")!.sprite]:[];await Promise.all([...Object.values(m.assets),...sprites].map(async path=>{const img=new Image();img.src=assetPath(path)!;await img.decode();}));if(!alive)return;setLayout(m);setCenter(introFinished.current?m.spawn:(m.plaza??m.spawn));}).catch(()=>{if(alive)setFailed(true);});return()=>{alive=false;c.abort();};},[retry,secondResident,previewAll]);
 useEffect(()=>{const el=stage.current;if(!el)return;const observer=new ResizeObserver(()=>setViewport({width:Math.max(1,el.clientWidth),height:Math.max(1,el.clientHeight)}));observer.observe(el);return()=>observer.disconnect();},[]);
 function finishIntro(){if(introTimer.current)clearTimeout(introTimer.current);introTimer.current=null;if(introFinished.current)return;introFinished.current=true;setIntro(false);setArrived(true);if(layout)setCenter(introTarget(layout));setWelcome(true);onIntroSeen();}
 useEffect(()=>{if(!layout||introFinished.current)return;const reduced=reducedMotion();if(reduced){finishIntro();return;}playSfx("worldDiscovery");const frame=requestAnimationFrame(()=>setCenter(introTarget(layout)));introTimer.current=setTimeout(finishIntro,2800);return()=>{cancelAnimationFrame(frame);if(introTimer.current)clearTimeout(introTimer.current);introTimer.current=null;};},[layout]);
 useEffect(()=>{const dialog=root.current;if(dialog&&!dialog.open)dialog.showModal();back.current?.focus();return()=>{if(dialog?.open)dialog.close();};},[]);
 useEffect(()=>{const el=exit?exitPanel.current:menu!=="none"||welcome?panel.current:null;if(el){const current=document.activeElement;if(current instanceof HTMLElement&&!el.contains(current))returnFocus.current=current;el.querySelector<HTMLElement>("button,summary,[tabindex=\"0\"]")?.focus();}else if(!intro){const current=returnFocus.current;if(current?.isConnected&&!current.closest("[inert]"))current.focus();else back.current?.focus();returnFocus.current=null;}},[exit,menu,welcome,intro]);
 function closeLayer(){if(exit){setExit(false);return false;}if(menu!=="none"){setMenu("none");setSelected("");return false;}if(welcome){setWelcome(false);return false;}if(intro){finishIntro();return false;}setExit(true);return false;}
 useBackLayer(1+(menu!=="none"||welcome?1:0)+(exit?1:0),closeLayer,80);

 function pointerDown(e:ReactPointerEvent<HTMLDivElement>){if(!(e.target as HTMLElement).closest(".sanctuary-actor"))setPicked(null);if(intro||welcome||menu!=="none"||exit||e.button!==0||(e.target as HTMLElement).closest("button"))return;
  pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});e.currentTarget.setPointerCapture(e.pointerId);
  if(pointers.current.size===2){const [a,b]=[...pointers.current.values()];pinch.current={dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom};drag.current=null;setGesture(true);return;}
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,center:camera};}
 function pointerEnd(e:ReactPointerEvent<HTMLDivElement>){pointers.current.delete(e.pointerId);if(pointers.current.size<2){pinch.current=null;setGesture(false);}drag.current=null;}
 function wheel(e:{deltaY:number}){setUserZoom(Math.min(baseZoom*2.4,Math.max(minZoom,zoom*Math.exp(-e.deltaY*.0015))));}
 function pointerMove(e:ReactPointerEvent<HTMLDivElement>){if(pointers.current.has(e.pointerId))pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const pz=pinch.current;if(pz&&pointers.current.size===2){const [a,b]=[...pointers.current.values()];setUserZoom(Math.min(baseZoom*2.4,Math.max(minZoom,pz.zoom*Math.hypot(a.x-b.x,a.y-b.y)/pz.dist)));return;}const d=drag.current;if(!d||d.id!==e.pointerId||!layout)return;setCenter(clampCamera({x:d.center.x-(e.clientX-d.x)/zoom,y:d.center.y-(e.clientY-d.y)/zoom},layout.size,viewport,zoom));}
 function move(dx:number,dy:number){if(layout)setCenter(clampCamera({x:camera.x+dx,y:camera.y+dy},layout.size,viewport,zoom));}
 function chooseResident(id:ResidentId){setActiveResident(id);setSelected("");if(picked!==id)playSfx("lxSelect");setPicked(picked===id?null:id);}
 function showInfo(id:ResidentId){setActiveResident(id);setPicked(null);setMenu("profile");}
 function talkTo(id:ResidentId){setCommitError(false);setActiveResident(id);setPicked(null);const n=availableDialogues(cat,state,ctx,id);const d=n.find(x=>!state.seen.includes(x.id)&&x.kind!=="scene")??n.find(x=>x.kind!=="scene");setSelected(d?.id??"");playSfx("lxOpen");setMenu("talk");}
 function openScene(id:string){const n=scenes.find(x=>x.id===id);if(!n||!layout)return;setActiveResident(n.resident);setSelected(id);setCenter(meetingAnchor(layout));setPicked(null);setMenu("talk");}
 const committing=useRef(false),[commitBusy,setCommitBusy]=useState(false),[commitError,setCommitError]=useState(false);
 function confirm(kind:"confirm"|"choose",choiceId?:string){if(!view||committing.current)return;if(liveCommit){committing.current=true;setCommitBusy(true);setCommitError(false);void liveCommit(view.id,choiceId).then(ok=>{if(ok){setSelected("");setMenu("none");}else setCommitError(true);}).catch(()=>setCommitError(true)).finally(()=>{committing.current=false;setCommitBusy(false);});return;}onState(commitDialogue(cat,view.id,state,ctx,{kind,choiceId,expectedRevision:state.revision}));setSelected("");setMenu("none");}
 const style=layout?{width:layout.size.width,height:layout.size.height,transform:"translate("+ (viewport.width/2-camera.x*zoom)+"px,"+(viewport.height/2-camera.y*zoom)+"px) scale("+zoom+")",backgroundImage:'url("'+assetPath(layout.assets.ground)+'")'}:undefined;
 return <dialog ref={root} className="sanctuary-shell" aria-label={worldTitle} onCancel={e=>{e.preventDefault();closeLayer();}}>
  <div ref={stage} className="sanctuary-viewport" data-ambient={ambient} inert={exit||menu!=="none"||welcome||intro} tabIndex={0} aria-label={l("Mapa da Lexovila. Use as setas para mover a câmera.","Lexoville map. Use arrow keys to move the camera.")} onKeyDown={e=>{if(e.target!==e.currentTarget||intro||menu!=="none"||welcome||exit)return;const d:Record<string,[number,number]>={ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]};if(d[e.key]){e.preventDefault();move(...d[e.key]);}}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onWheel={wheel}>
   {layout&&<div className={"sanctuary-world"+(intro?" sanctuary-travel":gesture?"":" sanctuary-smooth")} style={style}>
    {layout.size.width===1536&&layout.size.height===1024&&layout.spawn.x===720&&layout.spawn.y===620&&<div className="sanctuary-plaza-prototype" aria-hidden="true"><div className="sanctuary-plaza-ring"/><div className="sanctuary-plaza-emblem"/><div className="sanctuary-plaza-stones"/></div>}
    {facadeLots(layout).filter(lot=>inView(lot.rect[0]+lot.rect[2]/2,lot.rect[1]+lot.rect[3]/2)).map(lot=>{const [x,y,w,h]=lot.rect,id=lot.id.slice(4);return <img key={lot.id} aria-hidden="true" alt="" className="sanctuary-object" src={`/lexovila/buildings/${id}.svg`} loading="lazy" decoding="async" style={{left:x,top:y,width:w,height:h,zIndex:Math.round(y+h)}}/>;})}
    {layout.blockers?.filter(b=>(b.id.startsWith("rock-")||b.id.startsWith("wall-"))&&!farOut&&inView(b.x,b.y)).map(b=><img key={b.id} aria-hidden="true" alt="" className="sanctuary-object" src="/lexovila/buildings/rock.svg" loading="lazy" decoding="async" style={{left:b.x-b.r*1.35,top:b.y-b.r*1.1,width:b.r*2.7,height:b.r*2.2,zIndex:Math.round(b.y+b.r)}}/>)}
    {world!.objects.filter(o=>inView(o.x,o.y)&&!(farOut&&o.kind==="nature"&&(o.variant===4||o.variant===3))).map(o=>{const key=o.kind==="house"?"buildings":"nature",a=layout.atlas[key],k=o.scale??1,dw=a.drawWidth*k,dh=a.drawHeight*k,resident=layout.residents.find(r=>r.home===o.id);return <div aria-hidden="true" key={o.id} className={"sanctuary-object"+(o.kind==="house"?" sanctuary-house":"")} style={{...(o.sideBench?{width:64*k,height:64*k,backgroundImage:'url("'+assetPath(layout.assets.benchSide)+'")',backgroundSize:(64*k)+"px "+(64*k)+"px"}:spriteStyle(a,o.variant,assetPath(layout.assets[key])!,k)),left:o.x-(o.sideBench?32*k:dw/2),top:o.y-(o.sideBench?64*k:dh),zIndex:Math.round(o.y),transform:o.mirror?"scaleX(-1)":undefined}}>{o.kind==="house"&&previewAll&&resident&&<span className="sanctuary-house-accent" style={{backgroundColor:o.accent,backgroundImage:'url("'+assetPath(resident.sprite)+'")'}}/>}</div>;})}
    {arrived&&world&&(previewAll?layout.residents:layout.residents.filter(r=>ctx.residents.includes(r.id as ResidentId))).map(r=>{const id=r.id as ResidentId,p=residentProfile(cat,id,state,ctx);return p&&<Actor key={r.id} world={world} resident={r} atlas={id==="rabbit"?layout.atlas.rabbit:layout.atlas.resident} src={assetPath(id==="rabbit"?layout.assets.rabbit:r.sprite)!} paused={welcome||menu!=="none"||exit||picked===id} picked={picked===id} zoom={zoom} label={p.name+(newFor(id)?l(", nova conversa",", new conversation"):"")} relevant={newFor(id)} onSelect={()=>chooseResident(id)} onTalk={()=>talkTo(id)} onInfo={()=>showInfo(id)} talkLabel={l("Conversar","Talk")} infoLabel={l("Informações","Information")} positionRef={id==="rabbit"?actorPoint:undefined}/>;})}
    {arrived&&scenes.length>0&&<button className="sanctuary-meeting" aria-label={l("Encontro entre moradores","Resident encounter")} onClick={()=>openScene(scenes[0].id)} style={{left:meetingAnchor(layout).x,top:meetingAnchor(layout).y-70,zIndex:3000}}><RuneIcon name="chat"/></button>}
   </div>}
   {rain&&<div className="sanctuary-rain" aria-hidden="true">{drops.map(d=><i key={d.k} style={{left:d.x+"%",animationDelay:d.d+"s",animationDuration:d.s+"s"}}/>)}</div>}
   {ambient==="night"&&<div className="sanctuary-moon" aria-hidden="true"/>}
   <div className="sanctuary-ambient" aria-hidden="true" style={{backgroundColor:ambientTint[ambient]}}/>
   {ambient==="night"&&<div className="sanctuary-vignette" aria-hidden="true"/>}
   {(ambient==="night"||ambient==="evening")&&world&&<div className="sanctuary-glows" aria-hidden="true" style={{...style,backgroundImage:"none",opacity:ambient==="night"?1:.55}}>{world.objects.filter(o=>o.kind==="house").map(o=>{const at=layout!.atlas.buildings,r=at.drawWidth*(o.scale??1)*.62;return <i key={o.id} style={{left:o.x-r,top:o.y-at.drawHeight*(o.scale??1)*.42-r,width:r*2,height:r*2}}/>;})}</div>}
  </div>
  <button ref={back} inert={exit||menu!=="none"||welcome} className="sanctuary-back" aria-label={l("Voltar","Back")} onClick={()=>setExit(true)}><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
  {!layout&&!failed&&<div className="sanctuary-loading" role="status">{l("Abrindo a vila…","Opening the village…")}</div>}
  {failed&&<div className="sanctuary-loading" inert={exit} role="alert">{l("Mapa indisponível.","Map unavailable.")}<button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Retry")}</button></div>}
  {layout&&intro&&<div className="sanctuary-intro" inert={exit}><h2>{worldTitle}</h2><button className="secondary" onClick={finishIntro}>{l("Pular","Skip")}</button></div>}
  {welcome&&<div ref={panel} inert={exit} className="sanctuary-panel"><img src="/mascot/lexo-head-128.webp" alt="Lexo" width="56" height="56"/><p>{l("Este é o nosso lar! Aos poucos, vamos reencontrar os nossos amigos.","This is our home! Little by little, we'll find our friends again.")}</p><button onClick={()=>setWelcome(false)}>{l("Continuar","Continue")}</button></div>}
  {arrived&&!intro&&!welcome&&<div className="sanctuary-topright" inert={exit||menu!=="none"}><button aria-label={l("Encontrar morador","Find resident")} onClick={()=>{setPicked(null);setCenter(actorPoint.current);}}><RuneIcon name="focus"/></button><button aria-label={l("Álbum de habitantes","Resident album")} onClick={()=>{setPicked(null);setMenu("album");}}><RuneIcon name="book"/></button></div>}
  {arrived&&!intro&&!welcome&&<span className="sanctuary-clock" aria-label={l("Hora atual","Current time")}>{clock.toLocaleTimeString(locale==="en-GB"?"en-GB":"pt-PT",{hour:"2-digit",minute:"2-digit"})}</span>}
  {arrived&&!intro&&!welcome&&<FeedbackDot className="corner" context="lexovila" variant={target}/>}
  {arrived&&!intro&&!welcome&&<span className="sanctuary-count" role="status" aria-label={l("Moradores encontrados","Residents found")}>{ctx.residents.length}/{cat.albumOrder.length}</span>}
  {menu==="talk"&&<DialogueBubble key={view?.id??"end"} panelRef={panel} inert={exit} view={view} name={name} face={faceOf(activeResident)} target={target} onConfirm={()=>confirm("confirm")} onChoose={id=>confirm("choose",id)} onClose={()=>{setMenu("none");setSelected("");}} gloss={l("Toque numa palavra destacada","Tap a highlighted word")} qLabel={l("Tradução","Translation")} nextLabel={l("Continuar","Continue")} busy={commitBusy} error={commitError?l("Não conseguimos guardar. Toque para tentar novamente.","Could not save. Tap to retry."):undefined}/> }
  {menu!=="none"&&menu!=="talk"&&<div ref={panel} inert={exit} className="sanctuary-panel" role="region" aria-label={menu==="album"?l("Álbum","Album"):name}>
   {menu==="profile"&&profile&&<><div className="sanctuary-profile-head"><i className="sanctuary-face" style={faceOf(activeResident).style}/><h3>{name}</h3></div>{relationship&&relationship.residents.some(id=>id===activeResident)&&<p className="sanctuary-relationship">{relationship.names.filter(x=>x!==name).join(", ")} · {localRelationship(relationship.relationship)}{relationship.activity&&<> · {localRelationship(relationship.activity)}</>}</p>}<dl>{profile.fields.map(f=><div key={f.id}><dt>{f.label}</dt><dd>{f.value}{f.support&&<details><summary>?</summary>{f.support}</details>}</dd></div>)}</dl><button onClick={()=>talkTo(activeResident)}>{l("Conversar","Talk")}</button>{canPractice&&<button className="secondary" onClick={()=>setMenu("practice")}>{l("Praticar conversa","Practise conversation")}</button>}</>}
   {menu==="practice"&&<CumulativeConversation variant={target} known={practiceKnown} approvedPhases={ctx.evidence} speaker={name} onExit={()=>setMenu("profile")}/>}
   {menu==="album"&&<><h3>{l("Habitantes","Residents")} <small>{ctx.residents.length}/{cat.albumOrder.length}</small></h3><div className="sanctuary-album">{albumView(cat,state,ctx).map((slot,k)=>{const id=cat.albumOrder[k] as ResidentId,style=faceOf(id).style;return slot.unlocked?<button key={slot.slot} onClick={()=>{setActiveResident(slot.resident);setMenu("profile");}}><i className="sanctuary-album-face" style={style}/><span>{slot.name}</span></button>:<div key={slot.slot} className="sanctuary-album-locked" aria-label={l("Habitante desconhecido","Unknown resident")+" "+slot.slot}><i className="sanctuary-album-face" aria-hidden="true"/><span>?</span></div>;})}</div>{scenes.length>0&&<button onClick={()=>openScene(scenes[0].id)}>{l("Encontro entre moradores","Resident encounter")}</button>}</>}
   <button className="secondary" onClick={()=>{setMenu("none");setSelected("");}}>{l("Fechar","Close")}</button>
  </div>}
  {exit&&<div className="sanctuary-confirm"><div ref={exitPanel} role="alertdialog" aria-modal="true" aria-label={l("Sair da Lexovila?","Leave Lexoville?")}><h3>{l("Sair da Lexovila?","Leave Lexoville?")}</h3><button autoFocus onClick={()=>setExit(false)}>{l("Ficar","Stay")}</button><button className="secondary" onClick={onExit}>{l("Sair","Leave")}</button></div></div>}
 </dialog>;
}
type Face={style:CSSProperties};
const portraitOrder:ResidentId[]=["rabbit","dog","squirrel","cat","camel","goat","butterfly","otter","beaver","wolf","elephant","parrot","octopus","raven","owl"];
function faceOf(id:ResidentId):Face{
 if(id==="octopus")return {style:{backgroundImage:'url("/lexovila/npc/faces/octopus-portrait.png")',backgroundSize:"cover",backgroundPosition:"center"}};
 const cell=portraitOrder.indexOf(id);
 return {style:{backgroundImage:'url("/lexovila/npc/faces/portrait-atlas.png")',backgroundSize:"500% 300%",backgroundPosition:`${(cell%5)*25}% ${Math.floor(cell/5)*50}%`}};
}
function Actor({world,resident,atlas,src,paused,picked,zoom,label,relevant,onSelect,onTalk,onInfo,talkLabel,infoLabel,positionRef}:{world:VillageLayout;resident:VillageResident;atlas:Atlas;src:string;paused:boolean;picked:boolean;zoom:number;label:string;relevant:boolean;onSelect:()=>void;onTalk:()=>void;onInfo:()=>void;talkLabel:string;infoLabel:string;positionRef?:{current:Point}}){
 const route=useMemo(()=>residentRoute(world,resident),[world,resident]),time=useRef(routePhase(resident.id)),[pose,setPose]=useState(()=>patrolPosition(route,time.current));
 useEffect(()=>{const mq=matchMedia("(prefers-reduced-motion: reduce)");let raf=0,last=0;
  const first=patrolPosition(route,time.current);setPose(first);if(positionRef)positionRef.current={x:first.x,y:first.y};
  const stop=()=>{cancelAnimationFrame(raf);raf=0;last=0;};
  const tick=(now:number)=>{raf=requestAnimationFrame(tick);if(!last){last=now;return;}if(now-last<(perfLite()?90:40))return;time.current+=Math.min(.2,(now-last)/1000);last=now;const p=patrolPosition(route,time.current);if(positionRef)positionRef.current={x:p.x,y:p.y};setPose(p);};
  const update=()=>{stop();if(paused||picked||document.hidden||mq.matches||route.length<2)return;raf=requestAnimationFrame(tick);};
  update();document.addEventListener("visibilitychange",update);mq.addEventListener("change",update);
  return()=>{stop();document.removeEventListener("visibilitychange",update);mq.removeEventListener("change",update);};
 },[route,paused,picked]);
 const frame=picked?0:paused||!pose.moving?pose.row*3:pose.frame;
 return <div className="sanctuary-actor" style={{left:Math.round(pose.x-atlas.drawWidth/2),top:Math.round(pose.y-atlas.drawHeight),width:atlas.drawWidth,height:atlas.drawHeight,zIndex:Math.round(pose.y)+1}}>
  <button type="button" className="sanctuary-resident" aria-label={label} aria-pressed={picked} onClick={onSelect} style={{...spriteStyle(atlas,frame,src),left:0,top:0} as CSSProperties}>{relevant&&!picked&&<span className="sanctuary-bang" aria-hidden="true">!</span>}</button>
  {picked&&<div className="sanctuary-icons" style={{transform:"translateX(-50%) scale("+(1/zoom)+")"}}><button type="button" aria-label={talkLabel} onClick={onTalk}><RuneIcon name="chat"/></button><button type="button" aria-label={infoLabel} onClick={onInfo}><RuneIcon name="info"/></button></div>}
 </div>;
}
type DView={id:string;phrase:string;support:string;glossary:{target:string;support:string}[];choices:{id:string;label:string}[]};
function paginate(t:string,max:number):string[]{const out:string[]=[];let rest=t.trim();while(rest.length>max){let cut=Math.max(rest.lastIndexOf(". ",max),rest.lastIndexOf("? ",max),rest.lastIndexOf("! ",max));if(cut<max*.4)cut=rest.lastIndexOf(" ",max);if(cut<=0)cut=max;out.push(rest.slice(0,cut+1).trim());rest=rest.slice(cut+1).trim();}out.push(rest);return out;}
function DialogueBubble({panelRef,inert,view,name,face,target,onConfirm,onChoose,onClose,gloss,qLabel,nextLabel,busy=false,error}:{panelRef:{current:HTMLDivElement|null};inert:boolean;view:DView|null|undefined;name:string;face:Face;target:string;onConfirm:()=>void;onChoose:(id:string)=>void;onClose:()=>void;gloss:string;qLabel:string;nextLabel:string;busy?:boolean;error?:string}){
 const full=view?.phrase??"…",pages=useMemo(()=>paginate(full,96),[full]),[page,setPage]=useState(0),text=pages[Math.min(page,pages.length-1)],last=page>=pages.length-1,reduced=useMemo(()=>reducedMotion(),[]),[n,setN]=useState(reduced?text.length:0),[support,setSupport]=useState(false),[word,setWord]=useState("");
 const done=n>=text.length,blips=["lxSpeechLow","lxSpeechMid","lxSpeechHigh"] as const,base=useMemo(()=>[...name].reduce((a,c)=>a+c.charCodeAt(0),0)%3,[name]);
 useEffect(()=>{if(done)return;const id=setInterval(()=>setN(x=>{const m=Math.min(text.length,x+1);if(m%4===0&&text[m-1]!==" ")speechBlip(m/4,base);return m;}),28);return()=>clearInterval(id);},[done,text]);
 const choices=view?.choices??[];
 function advance(){if(busy)return;if(!done){setN(text.length);return;}if(!last){playSfx("lxOpen");setPage(page+1);setN(reduced?pages[page+1].length:0);setWord("");return;}if(!choices.length){playSfx("lxClose");view?onConfirm():onClose();}}
 const shown=text.slice(0,n),terms=(view?.glossary??[]).filter(g=>g.target).sort((a,b)=>b.target.length-a.target.length);
 const parts=terms.length?shown.split(new RegExp("("+terms.map(g=>g.target.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","i")):[shown];
 return <div className="sanctuary-dialogue" ref={panelRef} inert={inert} role="dialog" aria-label={name} onClick={advance}>
  <div className="sanctuary-dialogue-row">
   <div className="sanctuary-face" aria-hidden="true" style={face.style}/>
   <div className="sanctuary-bubble">
    <b className="sanctuary-speaker">{name}</b>
    {done&&support&&view?<p className="sanctuary-spoken-line sanctuary-translation">{view.support}</p>:<p lang={target} className="sanctuary-spoken-line">{parts.map((p,i)=>{const g=terms.find(t=>t.target.toLowerCase()===p.toLowerCase());return g?<button type="button" key={i} className="sanctuary-word" onClick={e=>{e.stopPropagation();playSfx("lxWord");setWord(word===g.support?"":g.support);}}>{p}</button>:<Fragment key={i}>{p}</Fragment>;})}</p>}
    {word&&<p className="sanctuary-word-tip">{word}</p>}
    {done&&<div className="sanctuary-bubble-foot">{view&&<button type="button" className="sanctuary-q" aria-label={qLabel} aria-pressed={support} onClick={e=>{e.stopPropagation();playSfx("lxTranslate");setSupport(!support);}}><RuneIcon name="translate"/></button>}{(!choices.length||!last)&&<button type="button" className="sanctuary-next" disabled={busy} aria-label={nextLabel} onClick={e=>{e.stopPropagation();advance();}}>▼</button>}</div>}
   </div>
  </div>
  {error&&<p role="alert" className="sanctuary-word-tip">{error}</p>}{busy&&<p role="status" className="sanctuary-word-tip">…</p>}{done&&choices.length>0&&<div className="sanctuary-choices">{choices.map(o=><button type="button" key={o.id} disabled={busy} onClick={e=>{e.stopPropagation();onChoose(o.id);}}>{o.label}</button>)}</div>}
 </div>;
}
