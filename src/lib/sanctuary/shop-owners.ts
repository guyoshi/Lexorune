// Lexovila shop owners: one new owner per shop (worlds 2-9). Names are adapted per language with
// Portuguese wordplay (not a copy of English); species are distinct from the 15 residents and from Lexo (a fox).
// The owner id (species) matches the `owner` field in shopMilestones (shop-unlock.ts). Art/sprites are still pending.
import { text, local } from "../npc/model.ts";
import type { Text, NpcLocale } from "../npc/model.ts";
import type { ShopId } from "./shop-unlock.ts";

export type ShopOwnerId="giraffe"|"mole"|"rooster"|"pigeon"|"fennec"|"swallow"|"bear"|"dolphin"|"badger";
export type ShopOwner={id:ShopOwnerId;gender:"female"|"male";species:Text;name:Text};

// Keyed by shop, mirroring shopMilestones in shop-unlock.ts (same 9 shops, same owner id).
export const SHOP_OWNERS:Readonly<Record<ShopId,ShopOwner>>={
 market:{id:"giraffe",gender:"female",species:text("girafa","giraffe","jirafa"),name:text("Gira","Gigi","Jira")},
 library:{id:"mole",gender:"male",species:text("toupeira","mole","topo"),name:text("Tomo","Digby","Topín")},
 cafe:{id:"rooster",gender:"male",species:text("galo","rooster","gallo"),name:text("Ponto","Brewster","Quique")},
 post:{id:"pigeon",gender:"male",species:text("pombo","pigeon","paloma"),name:text("Selo","Penn","Palomo")},
 hotel:{id:"fennec",gender:"male",species:text("feneco","fennec","feneco"),name:text("Orelha","Finn","Mimo")},
 travel:{id:"swallow",gender:"female",species:text("andorinha","swallow","golondrina"),name:text("Ida","Skye","Ala")},
 restaurant:{id:"bear",gender:"female",species:text("ursa","bear","osa"),name:text("Mel","Honey","Miel")},
 observatory:{id:"dolphin",gender:"female",species:text("golfinho","dolphin","delfín"),name:text("Estrela","Delphi","Delfi")},
 workshop:{id:"badger",gender:"male",species:text("texugo","badger","tejón"),name:text("Remendo","Brock","Teo")},
};
export const ownerForShop=(shop:ShopId):ShopOwner=>SHOP_OWNERS[shop];
export const ownerById=(id:ShopOwnerId):ShopOwner|undefined=>Object.values(SHOP_OWNERS).find(o=>o.id===id);
export const ownerName=(id:ShopOwnerId,locale:NpcLocale|"pt-BR"):string=>{const o=ownerById(id);return o?local(o.name,locale):id;};
