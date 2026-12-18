// Historic automatic milestones (16/12/2026). Retained for grandfathering existing shops only.
// Presentation/data only: the phase comes from the learner's server route (approved), never a click or visit.
export type ShopId="restaurant"|"market"|"cafe"|"post"|"travel"|"library"|"hotel"|"workshop"|"observatory";
export type ShopMilestone={shop:ShopId;owner:string;world:string;phase:string;forms:readonly string[]};
// One owner per world, worlds 2-9 only: world 1 releases no owner (Gui, 16/12/2026). The owner id is the species;
// names, gender and species per language live in src/lib/sanctuary/shop-owners.ts (art/sprites still pending).
export const shopMilestones:readonly ShopMilestone[]=[
 {shop:"market",owner:"giraffe",world:"02-village",phase:"village.description",forms:["has","looks","tall","small"]},
 {shop:"library",owner:"mole",world:"02-village",phase:"village.objects",forms:["this","that","mine","yours"]},
 {shop:"cafe",owner:"rooster",world:"03-forest",phase:"forest.time",forms:["at","on","o'clock","half past"]},
 {shop:"post",owner:"pigeon",world:"04-city",phase:"city.requests",forms:["can","could","may","here you are"]},
 {shop:"hotel",owner:"fennec",world:"05-desert",phase:"desert.reservation",forms:["book","reserve","free","full"]},
 {shop:"travel",owner:"swallow",world:"06-mountains",phase:"mountains.experience",forms:["ever","just","already","yet"]},
 {shop:"restaurant",owner:"bear",world:"07-future",phase:"future.invitations",forms:["would you like","let's","how about","I'd love to"]},
 {shop:"observatory",owner:"dolphin",world:"08-ocean",phase:"ocean.media",forms:["I think","I agree","recommend","review"]},
 {shop:"workshop",owner:"badger",world:"09-kingdom",phase:"kingdom.problem",forms:["broken","fix","repair","refund"]}
];
export const shopIds:readonly ShopId[]=shopMilestones.map(m=>m.shop);
const byShop=new Map(shopMilestones.map(m=>[m.shop,m]));
export const milestoneFor=(shop:ShopId)=>byShop.get(shop)??null;
export function parseShopMilestones(x:unknown):ShopMilestone[]|null{
 if(!Array.isArray(x)||x.length!==9)return null;const seen=new Set<string>(),phases=new Set<string>(),out:ShopMilestone[]=[];
 for(const r of x){if(!r||typeof r!=="object")return null;const m=r as Record<string,unknown>;
  if(typeof m.shop!=="string"||!shopIds.includes(m.shop as ShopId)||seen.has(m.shop))return null;
  if(typeof m.owner!=="string"||!m.owner.trim()||typeof m.world!=="string"||!m.world.trim()||typeof m.phase!=="string"||!/^[a-z][a-z0-9]*\.[a-z][a-z0-9.-]*$/.test(m.phase)||phases.has(m.phase))return null;
  if(!Array.isArray(m.forms)||m.forms.length<1||m.forms.length>8||!m.forms.every(f=>typeof f==="string"&&f.trim().length>0))return null;
  seen.add(m.shop);phases.add(m.phase);out.push({shop:m.shop as ShopId,owner:m.owner,world:m.world,phase:m.phase,forms:m.forms as string[]});}
 return out.length===9?out:null;
}
// Historical gate: derive grandfathered shops from server approvals before the invitation rollout.
export function unlockedShops(approvedPhases:readonly string[],milestones:readonly ShopMilestone[]=shopMilestones):ShopId[]{
 const approved=new Set(approvedPhases.filter(x=>typeof x==="string"));
 return milestones.filter(m=>approved.has(m.phase)).map(m=>m.shop);
}
export function lockedShops(unlocked:readonly ShopId[],milestones:readonly ShopMilestone[]=shopMilestones):ShopId[]{
 const open=new Set(unlocked);
 return milestones.filter(m=>!open.has(m.shop)).map(m=>m.shop);
}
export type ShopNotice={pt:string;en:string;es:string;ptBody:string;enBody:string;esBody:string;button:{pt:string;en:string;es:string}};
export const shopAnnouncement:ShopNotice={
 pt:"Há um morador novo na Lexovila",en:"There's a new resident in Lexoville",es:"Hay un residente nuevo en Lexovilla",
 ptBody:"Uma loja nova abriu na Lexovila. Passe por lá quando quiser.",enBody:"A new shop has opened in Lexoville. Drop by whenever you like.",esBody:"Se ha abierto una tienda nueva en Lexovilla. Pásate cuando quieras.",
 button:{pt:"Ir à Lexovila",en:"Go to Lexoville",es:"Ir a Lexovilla"}
};
export const shopNoticeKey=(adventureId:string,locale:string)=>`lexorune:shop-notice:${adventureId}:${locale}`;
export function parseShopNoticeSnapshot(value:unknown):string[]|null{return Array.isArray(value)&&value.every(x=>typeof x==="string")?value:null;}
// Owners unlocked since the previous snapshot; the first snapshot is silent so existing learners are not flooded.
export function newShopOwners(previous:readonly string[]|null,current:readonly string[]):ShopId[]{
 if(!previous)return [];
 const seen=new Set(previous);
 return current.filter((id):id is ShopId=>!seen.has(id)&&shopIds.includes(id as ShopId));
}

/** Authoring contract: all specified requirements must be satisfied. Omit a field when it is not needed.
 *  Use stable phase and lexical item IDs, not literal words, CEFR guesses or visits. */
export type ShopRequirements={phases?:readonly string[];items?:readonly string[]};
export type ShopEvidence={approved:readonly string[];known:readonly string[]};
export const meetsShopRequirements=(req:ShopRequirements,evidence:ShopEvidence)=>
 (req.phases?.length??0)+(req.items?.length??0)>0&&
 (req.phases??[]).every(id=>evidence.approved.includes(id))&&(req.items??[]).every(id=>evidence.known.includes(id));
export type ShopInvitation={shop:ShopId;title:readonly [string,string];requires:ShopRequirements;portrait?:string};
export const shopInvitations:readonly ShopInvitation[]=[
 {shop:"market",title:["Mercado","Market"],requires:{phases:["village.description","village.objects"]}},
 {shop:"library",title:["Biblioteca","Library"],requires:{phases:["village.description","village.objects"]}},
 {shop:"cafe",title:["Café","Café"],requires:{phases:["forest.time"]}},
 {shop:"restaurant",title:["Restaurante","Restaurant"],requires:{phases:["city.menu"]}},
 {shop:"post",title:["Correios","Post office"],requires:{phases:["city.requests"]}},
 {shop:"hotel",title:["Hotel","Hotel"],requires:{phases:["desert.reservation"]}},
 {shop:"travel",title:["Agência de viagens","Travel agency"],requires:{phases:["mountains.experience"]}},
 {shop:"observatory",title:["Observatório","Observatory"],requires:{phases:["ocean.media"]}},
 {shop:"workshop",title:["Oficina","Workshop"],requires:{phases:["kingdom.problem"]}},
];
export function eligibleShopInvitations(evidence:ShopEvidence,opened:readonly ShopId[]){
 return shopInvitations.filter(m=>!opened.includes(m.shop)&&meetsShopRequirements(m.requires,evidence));
}
export function invitationOptions(evidence:ShopEvidence,opened:readonly ShopId[]){return eligibleShopInvitations(evidence,opened).slice(0,2);}
export function invitedShops(evidence:ShopEvidence,invited:readonly ShopId[],legacy:readonly ShopId[]){
 const earlier=new Set(unlockedShops(evidence.approved));
 return shopInvitations.filter(m=>legacy.includes(m.shop)&&earlier.has(m.shop)||invited.includes(m.shop)&&meetsShopRequirements(m.requires,evidence)).map(m=>m.shop);
}
// Protect all shops which were already automatically unlocked at the beginning of the rollout.
// This timestamp is not a new progression requirement and is never based on a device clock.
export const shopInvitationCutover="2026-12-18T11:14:20Z";
export function legacyShopInvitations(approvals:readonly {phase_id:string;transfer_at:string}[]){
 return unlockedShops(approvals.filter(p=>Number.isFinite(Date.parse(p.transfer_at))&&Date.parse(p.transfer_at)<Date.parse(shopInvitationCutover)).map(p=>p.phase_id));
}
export const shopInviteKey=(adventureId:string,locale:string,shop:ShopId)=>`lexorune:shop-invited:v1:${adventureId}:${locale}:${shop}`;
export function parseShopInvitations(rows:readonly {key:string;value:string}[],adventureId:string,locale:string){
 return shopIds.filter(shop=>rows.some(r=>r.key===shopInviteKey(adventureId,locale,shop)&&r.value==="true"));
}
export const shopInviteNoticeKey=(adventureId:string,locale:string)=>`lexorune:shop-invite-notice:v1:${adventureId}:${locale}`;
// The invitation is a narrative choice, not oral assessment or credit. First greeting uses the
// Island's already taught greeting; more missions can add their own requirements and lines.
export function invitationGreeting(locale:string){
 return locale.startsWith("es")?{correct:"¡Hola!",other:"¡Adiós!"}: {correct:"Hello!",other:"Goodbye!"};
}

export const shopInviteAnnouncement:ShopNotice={pt:"Há um novo convite na Lexovila",en:"A new invitation in Lexoville",es:"Hay una nueva invitación en Lexovilla",ptBody:"Passe pela Lexovila quando quiser convidar um novo morador.",enBody:"Visit Lexoville whenever you want to invite a new resident.",esBody:"Visita Lexovilla cuando quieras invitar a un nuevo residente.",button:shopAnnouncement.button};
