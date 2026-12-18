import {supabase} from "../supabase";
import {parseRoute} from "../locale-route";
import type {Adventure} from "../onboarding";
import {eligibleShopInvitations,invitedShops,legacyShopInvitations,parseShopInvitations,shopInvitationCutover,shopInviteKey,shopInvitations,meetsShopRequirements,invitationOptions,shopIds,shopNoticeKey,parseShopNoticeSnapshot} from "./shop-unlock";
import type {ShopId,ShopEvidence} from "./shop-unlock";
import {loadLessonHistory} from "../lesson-history";
type Scope=Pick<Adventure,"id"|"target_locale">;
export type InvitationState={evidence:ShopEvidence;opened:ShopId[];available:ShopId[];userId:string;invited:ShopId[]};
export async function readShopInvitations(adventure:Scope,approved?:readonly string[],known?:readonly string[]):Promise<InvitationState>{
 const client=supabase;if(!client)throw Error("offline");
 const {data:auth,error:authError}=await client.auth.getUser();if(authError||!auth.user)throw Error("auth");
 const userId=auth.user.id,oldKey=shopNoticeKey(adventure.id,adventure.target_locale),keys=[oldKey,...shopIds.map(shop=>shopInviteKey(adventure.id,adventure.target_locale,shop))];
 const [route,stored,legacy,history]=await Promise.all([
  approved===undefined?client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}):Promise.resolve(null),
  client.from("learner_state").select("key,value").eq("user_id",userId).in("key",keys),
  client.from("locale_phase_approvals").select("phase_id,transfer_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0").lt("transfer_at",shopInvitationCutover),
  known===undefined&&shopInvitations.some(m=>m.requires.items?.length)?loadLessonHistory(adventure).catch(()=>null):Promise.resolve(null)
 ]);
 if(route?.error||stored.error||legacy.error)throw Error("history");
 const phases=approved??parseRoute(route?.data).filter(p=>p.state==="approved").map(p=>p.id),evidence={approved:phases,known:known??history?.known??[]};
 const invited=parseShopInvitations(stored.data??[],adventure.id,adventure.target_locale);let previous:readonly string[]=[];try{previous=parseShopNoticeSnapshot(JSON.parse(stored.data?.find(row=>row.key===oldKey)?.value??"null"))??[];}catch{/* malformed historic notice is not evidence */}
 const earlier=[...new Set([...legacyShopInvitations(legacy.data??[]),...shopIds.filter(id=>previous.includes(id))])],opened=invitedShops(evidence,invited,earlier);
 return {evidence,opened,available:eligibleShopInvitations(evidence,opened).map(x=>x.shop),userId,invited};
}
export async function acceptShopInvitation(adventure:Scope,shop:ShopId){
 const client=supabase;if(!client)throw Error("offline");
 const snapshot=await readShopInvitations(adventure);
 const candidate=shopInvitations.find(x=>x.shop===shop);
 if(!candidate||!meetsShopRequirements(candidate.requires,snapshot.evidence))throw Error("requirements");
 if(snapshot.opened.includes(shop))return snapshot;
 if(!invitationOptions(snapshot.evidence,snapshot.opened).some(x=>x.shop===shop))throw Error("choice");
 // One idempotent key per shop: simultaneous invitations do not overwrite each other.
 // This is private fictional UI state, not assessment evidence. Eligibility is rechecked on reads.
 const result=await client.from("learner_state").upsert({user_id:snapshot.userId,key:shopInviteKey(adventure.id,adventure.target_locale,shop),value:"true",updated_at:new Date().toISOString()},{onConflict:"user_id,key"});
 if(result.error)throw result.error;
 const updated=await readShopInvitations(adventure);
 if(!updated.opened.includes(shop))throw Error("confirm");
 return updated;
}
