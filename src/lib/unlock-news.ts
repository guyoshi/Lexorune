import type {Pair} from "./collections/model.ts";
// Small "what's new" hints. Presentation only: never grants access, never stored remotely.
export type NewsKind="library"|"cinema"|"games"|"phase";
export const newsText:Record<NewsKind,Pair>={library:["Novidade na Biblioteca","New in the Library"],cinema:["Novidade no Cinema","New in the Cinema"],games:["Novidade no Salão de Jogos","New in the Game Hall"],phase:["Nova fase disponível","New stage available"]};
export const newsKey=(adventureId:string,variant:string)=>"lexorune:news:"+adventureId+":"+variant;
export function parseNewsSnapshot(value:unknown):string[]|null{return Array.isArray(value)&&value.every(x=>typeof x==="string")?value:null;}
// Ids are "kind:id". The first snapshot (null) is stored silently so existing learners get no flood.
export function newsKinds(previous:readonly string[]|null,current:readonly string[]):NewsKind[]{
 if(!previous)return [];
 const seen=new Set(previous),kinds=new Set<NewsKind>();
 for(const id of current)if(!seen.has(id)){const k=id.split(":")[0] as NewsKind;if(k in newsText)kinds.add(k);}
 return (["phase","library","cinema","games"] as const).filter(k=>kinds.has(k));
}
