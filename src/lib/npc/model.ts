// Versioned fictional dialogue contract. Pure data and state; no personal memory, AI, grading or persistence.
export const npcSchemaVersion=1 as const;
export type NpcLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
export type Text={pt:string;en:string;es:string;us?:string;mx?:string};
export const text=(pt:string,en:string,es:string,us?:string,mx?:string):Text=>({pt,en,es,...(us?{us}:{}),...(mx?{mx}:{})});
export function local(t:Text,locale:NpcLocale|"pt-BR"){return locale==="pt-BR"?t.pt:locale==="en-US"?t.us??t.en:locale==="es-MX"?t.mx??t.es:locale==="es-ES"?t.es:t.en;}
export type ResidentId="rabbit"|"dog"|"squirrel"|"cat"|"camel"|"goat"|"butterfly"|"otter"|"beaver"|"wolf"|"elephant"|"parrot"|"octopus"|"raven"|"owl";
export type Field="favorite_colour"|"favorite_food"|"favorite_hobby"|"favorite_place"|"personality"|"personal_story"|"closest_friend";
export type FactId=`npc.${ResidentId}.${Field}`;
export type Resident={id:ResidentId;world:string;gender:"female"|"male";name:Text;species:Text;facts:readonly Fact[]};
export type Fact={id:FactId;field:Field;kind:"fixed"|"variable"|"derived";label:Text;value?:Text;options?:readonly Choice[];requires:readonly string[];requiresResidents?:readonly ResidentId[]};
export type Choice={id:string;label:Text;requiresResidents?:readonly ResidentId[]};
export type DialogueCondition={sceneId:string;choiceId:string};
export type DialogueNode={id:string;resident:ResidentId;kind:"greeting"|"reveal"|"suggest"|"resolve"|"recall"|"scene";text:Text;requires:readonly string[];residents:readonly ResidentId[];after:readonly string[];conditions?:readonly DialogueCondition[];permanent:boolean;contextSlot?:"resident-count"|"leisure-topic";fact?:FactId;choices?:readonly Choice[];glossary?:readonly Text[];mood:"happy"|"curious"|"thinking";voice:"text-only"|"authored";};
export type NpcCatalogue={schemaVersion:typeof npcSchemaVersion;revision:number;residents:readonly Resident[];albumOrder:readonly ResidentId[];nodes:readonly DialogueNode[]};
export type NpcContext={adventureId:string;locale:NpcLocale;residents:readonly ResidentId[];evidence:readonly string[];time:"morning"|"day"|"evening"|"night";knownItems?:readonly string[];personalisation?:{consent:boolean;leisureTopic?:string};unlocked?:readonly string[]};
export type NpcState={schemaVersion:typeof npcSchemaVersion;adventureId:string;locale:NpcLocale;revision:number;seen:readonly string[];discovered:readonly FactId[];pending:Readonly<Partial<Record<FactId,string>>>;decided:Readonly<Partial<Record<FactId,string>>>;sceneChoices:Readonly<Record<string,string>>};
export function newNpcState(adventureId:string,locale:NpcLocale):NpcState{return {schemaVersion:npcSchemaVersion,adventureId,locale,revision:0,seen:[],discovered:[],pending:{},decided:{},sceneChoices:{}};}
export const fields:readonly Field[]=["favorite_colour","favorite_food","favorite_hobby","favorite_place","personality","personal_story","closest_friend"];
