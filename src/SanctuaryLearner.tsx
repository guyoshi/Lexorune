import {extraCatalogue} from "./lib/expression-extras";
import {reviewVersion,loadLessonHistory} from "./lib/lesson-history";
// Learner route: the server alone authorizes rescue and dialogue events.
import {useEffect,useRef,useState} from "react";
import {supabase} from "./lib/supabase";
import type {Adventure} from "./lib/onboarding";
import type {NpcContext,NpcLocale,NpcState} from "./lib/npc/model";
import {replayNpcEvents} from "./lib/npc/replay";
import {sanctuaryNpcAdapter as npc} from "./lib/sanctuary/npc-adapter";
import {ShopInvitations} from "./ShopInvitations";
import {readShopInvitations,acceptShopInvitation} from "./lib/sanctuary/shop-invitations-account";
import type {InvitationState} from "./lib/sanctuary/shop-invitations-account";
import type {ShopId} from "./lib/sanctuary/shop-unlock";
import {SanctuaryPreview} from "./SanctuaryPreview";
import {sanctuaryName} from "./lib/sanctuary/access";
import {parseRoute} from "./lib/locale-route";
import {useUi} from "./lib/i18n";
type Context=Omit<NpcContext,"time">;
type Loaded={context:Context;state:NpcState;introSeen:boolean;invitations:InvitationState|null};
type Pending={node:string;expected:number;request:string};
export function SanctuaryLearner({adventure,onExit}:{adventure:Adventure;onExit:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [loaded,setLoaded]=useState<Loaded|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const pending=useRef<Pending|null>(null),alive=useRef(false);
 const args={p_adventure:adventure.id,p_catalogue:npc.cat.revision};
 async function read():Promise<Loaded>{
  const client=supabase;if(!client)throw Error("offline");
  const extraIds=extraCatalogue(adventure.target_locale).map(e=>e.id);
  const receipts=async()=>{
   try {
    const {data,error}=await client.from("lesson_review_attempts").select("item_id")
      .eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale)
      .eq("route_version",reviewVersion).eq("modality","recognition").eq("result","correct")
      .in("item_id",extraIds);
    return error?[]:(data??[]).map(row=>String(row.item_id)).filter(id=>extraIds.includes(id));
   } catch {return [];}
  };
  const [route,stream,history,extras]=await Promise.all([client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}),client.rpc("lexorune_sanctuary_read_v1",args),loadLessonHistory(adventure).catch(()=>null),receipts()]);
  if(route.error||stream.error||!stream.data||stream.data.locale!==adventure.target_locale||typeof stream.data.introSeen!=="boolean")throw Error("scope");
  const approved=parseRoute(route.data).filter(p=>p.state==="approved").map(p=>p.id);
  const known=[...new Set([...(history?.known??[]),...extras])];
  // Invitation state is optional and cannot block the rescue or core dialogue.
  const invitations=await readShopInvitations(adventure,approved,known).catch(()=>null);
  const current:Context={adventureId:adventure.id,locale:adventure.target_locale as NpcLocale,residents:["rabbit"],knownItems:known,evidence:approved,unlocked:invitations?.opened??[]};
  const replay=replayNpcEvents(npc.cat,{...current,time:"day"},stream.data);
  if(!replay.ok)throw Error("history");
  return {context:current,state:replay.state,introSeen:stream.data.introSeen,invitations};
 }
 useEffect(()=>{alive.current=true;setLoaded(null);setError(false);pending.current=null;let current=true;void read().then(x=>{if(current)setLoaded(x);}).catch(()=>{if(current)setError(true);});return()=>{current=false;alive.current=false;};},[adventure.id,adventure.target_locale,retry]);
 async function commit(node:string,choiceId?:string){
  if(!loaded||!supabase||choiceId!==undefined)return false;
  const expected=loaded.state.revision,request=pending.current?.node===node&&pending.current.expected===expected?pending.current.request:crypto.randomUUID();
  pending.current={node,expected,request};
  try{
   const r=await supabase.rpc("lexorune_sanctuary_append_v1",{...args,p_expected:expected,p_request:request,p_node:node});
   if(r.error)throw r.error;
   // Another device may have advanced the curriculum as well as the dialogue history.
   const updated=await read();
   if(alive.current)setLoaded(previous=>({...updated,invitations:updated.invitations??previous?.invitations??null,context:{...updated.context,unlocked:updated.invitations?.opened??previous?.context.unlocked??[]},introSeen:updated.introSeen||previous?.introSeen===true}));
   pending.current=null;
   return updated.state.seen.includes(node);
  }catch{return false;}
 }
 async function refreshInvitations(){try{const next=await readShopInvitations(adventure);if(alive.current)setLoaded(old=>old?{...old,invitations:next,context:{...old.context,unlocked:next.opened}}:old);}catch{/* retry remains visible */}}
 async function invite(shop:ShopId){try{const next=await acceptShopInvitation(adventure,shop);if(alive.current)setLoaded(old=>old?{...old,invitations:next,context:{...old.context,unlocked:next.opened}}:old);return true;}catch{return false;}}
 if(!loaded)return <section className="practice"><h2>{sanctuaryName(adventure.target_locale)}</h2>{error?<><p role="alert">{l("Não foi possível abrir a vila ou confirmar seu resgate.","Could not open the village or verify your rescue.")}</p><button onClick={()=>setRetry(x=>x+1)}>{l("Tentar novamente","Retry")}</button></>:<p role="status">{l("Abrindo…","Opening…")}</p>}<button className="secondary" onClick={onExit}>{l("Voltar","Back")}</button></section>;
 return <SanctuaryPreview inviteControl={<ShopInvitations state={loaded.invitations} target={adventure.target_locale} onAccept={invite} onRetry={refreshInvitations}/>} npc={npc} worldTitle={sanctuaryName(adventure.target_locale)} target={loaded.context.locale} state={loaded.state} onState={()=>{}} liveContext={loaded.context} liveCommit={commit} introSeen={loaded.introSeen} onIntroSeen={()=>{void Promise.resolve(supabase?.rpc("lexorune_sanctuary_intro_v1",args)).then(r=>{if(r&&!r.error&&r.data===true&&alive.current)setLoaded(x=>x?{...x,introSeen:true}:x);}).catch(()=>{/* The next entry retries an unconfirmed introduction. */});}} onExit={onExit} advanced={false} secondResident={false} timeMode="auto" simulatedInterest=""/>;
}
