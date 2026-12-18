// Lexovila shops stay hidden until the shop owner's vocabulary milestone is proven by server receipts.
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
// Evidence: the anchor phase must be approved in the server route. Extra forms are documented, never inferred from typing.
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
