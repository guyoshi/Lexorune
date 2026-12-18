import {meetsShopRequirements} from "./shop-unlock.ts";
import type {ShopEvidence,ShopId,ShopRequirements} from "./shop-unlock.ts";
import {dialogueChunk} from "../worlds/island/reference-dialogues.ts";
import {target} from "../early-island.ts";
import type {TargetLocale} from "../study/core.ts";
type Pair=readonly [string,string];
/** Add a row, not a component: optional phase/word IDs + the taught lines by stable item ID.
 *  Every option and NPC line must already be known; the renderer never invents or translates vocabulary. */
export type ShopMission={id:string;shop:ShopId|"all";requires:ShopRequirements;prompt:Pair;npcLine?:string;answer:string;other:string};
export const shopMissions:readonly ShopMission[]=[
 {id:"shop.welcome",shop:"all",requires:{phases:["island.greet"]},prompt:["Você chegou ao estabelecimento. Cumprimente o morador.","You've arrived at the shop. Greet the resident."],answer:"hello",other:"bye"},
 {id:"shop.market.found-bag",shop:"market",requires:{phases:["village.objects"]},prompt:["Encontrou uma mochila no mercado. Pergunte se pertence ao cliente.","You found a bag in the market. Ask whether it belongs to the customer."],answer:"v-your-bag",other:"v-red-phone"},
 {id:"shop.library.return-book",shop:"library",requires:{phases:["village.objects"]},prompt:["O bibliotecário pergunta de quem é o livro. Responda que é dele.","The librarian asks who owns the book. Say that it is theirs."],npcLine:"v-whose",answer:"v-yours",other:"v-your-bag"},
];
export function availableShopMissions(shop:ShopId,evidence:ShopEvidence,variant:TargetLocale){
 return shopMissions.filter(m=>m.shop==="all"||m.shop===shop).flatMap(m=>{
  const items=[...new Set([...(m.requires.items??[]),m.answer,m.other,...(m.npcLine?[m.npcLine]:[])])];
  if(!meetsShopRequirements({...m.requires,items},evidence))return [];
  const answer=dialogueChunk(m.answer,variant),other=dialogueChunk(m.other,variant),line=m.npcLine?dialogueChunk(m.npcLine,variant):null;
  if(!answer||!other||m.npcLine&&!line)return [];
  const a=target(answer,variant),b=target(other,variant),npcLine=line?target(line,variant):null;
  if(!a||!b||a===b||m.npcLine&&!npcLine)return [];
  return [{...m,response:a,distractor:b,line:npcLine}];
 });
}
