// Partial, editorially confirmed anchors; these are not full transcript contracts.
import type {CollectionItem} from "./model.ts";
import {dialogueChunk} from "../worlds/island/reference-dialogues.ts";
export function collectionLexicalAnchors(item:CollectionItem):string[]{
 const keys=item.id.startsWith("lost-traveller-")?["morning","thanks","bye","where-station"]:item.id.startsWith("a-glass-of-water-")?["morning","thanks","bye","where-station"]:item.id.startsWith("welcome-to-our-village-")?["where-from","from"]: [];
 return keys.map(k=>dialogueChunk(k,item.locale).id);
}
export function collectionFamiliarity(item:CollectionItem,observed:ReadonlySet<string>){
 const ids=collectionLexicalAnchors(item);
 return ids.length?ids.filter(id=>observed.has(id)).length/ids.length:0;
}
