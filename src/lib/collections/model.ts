import type {CinemaCategory} from "./cinema-categories.ts";
// Authorial optional content, separate from lesson grades and review evidence.
export type RoomKind="library"|"cinema"|"games";
export type CollectionLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
export type Pair=readonly [string,string];
export const roomNames:Record<RoomKind,Pair>={library:["Biblioteca","Library"],cinema:["Cinema","Cinema"],games:["Salão de Jogos","Game Hall"]};
export const roomAnchors:Record<RoomKind,string>={library:"village.identity",cinema:"village.objects",games:"island.identify"};
export const libraryGenres=[
 {id:"adventure",pt:"Aventura e fantasia",en:"Adventure and fantasy",symbol:"✦",color:"#527f93"},
 {id:"culture",pt:"Mundo e culturas",en:"World and cultures",symbol:"◎",color:"#487b63"},
 {id:"history",pt:"História e pessoas",en:"History and people",symbol:"⌛",color:"#a16d45"},
 {id:"humour",pt:"Humor e cotidiano",en:"Humour and everyday life",symbol:"☀",color:"#ad8261"},
 {id:"mystery",pt:"Mistério e suspense",en:"Mystery and suspense",symbol:"◇",color:"#7661a1"},
 {id:"classics",pt:"Clássicos e lendas",en:"Classics and legends",symbol:"❧",color:"#914e61"}
] as const;
export type Genre=typeof libraryGenres[number]["id"];
type Rights={kind:"original"|"public-domain-verified"|"licensed";credit:string;source?:string;reviewedOn:string};
type Base={id:string;version:number;locale:CollectionLocale;title:string;description:Pair;minutes:number;requiredPhases:readonly string[];rights:Rights;cover?:string};
export type Gloss={term:string;meaning:Pair;phaseId?:string};
export type Segment={text:string;speaker?:string;glossary?:readonly Gloss[]};
export type BookQuestion={prompt:Pair;choices:readonly {label:Pair;symbol:string}[];answer:number};
export type Book=Base&{kind:"library";genre:Genre;pages:readonly (readonly Segment[])[];narration:"device"|"approved-course-audio"|"recorded-book";recordedAudioRoot?:string;illustrations?:readonly {src:string;alt:Pair}[];titleGlossary?:readonly Gloss[];questions?:readonly BookQuestion[]};
/** Filme do Claude: SVG desenhado ao vivo (script+data), bocas pelo timing do idioma; `video` aponta para o áudio Opus/WebM. */
export type LiveFilm={script:string;data:string;timing:string};
export type Film=Base&{kind:"cinema";category?:CinemaCategory;video:string;live?:LiveFilm;captions:string;transcript:readonly string[];supportCaptions?:Readonly<Record<string,string>>};
export type Game=Base&{kind:"games";engine:string};
export type CollectionItem=Book|Film|Game;
export const itemKey=(item:CollectionItem)=>item.id+":v"+item.version;
export const mediaPath=(value:unknown,extensions:string)=>typeof value==="string"&&/^\/collections\/[a-z0-9][a-zA-Z0-9/_\-.]*$/.test(value)&&!value.includes("..")&&new RegExp("\\.(?:"+extensions+")$","i").test(value);
function validGloss(g:Gloss,text:string,phases:readonly string[]){return g.term.trim().length>0&&text.toLocaleLowerCase().includes(g.term.toLocaleLowerCase())&&g.meaning.length===2&&g.meaning.every(Boolean)&&(!g.phaseId||phases.includes(g.phaseId));}
export function validCollectionItem(item:CollectionItem){
 const base=/^[a-z][a-z0-9-]{1,79}$/.test(item.id)&&Number.isSafeInteger(item.version)&&item.version>0&&["en-GB","en-US","es-ES","es-MX"].includes(item.locale)&&!!item.title.trim()&&item.description.length===2&&item.description.every(x=>!!x.trim())&&Number.isFinite(item.minutes)&&item.minutes>0&&item.requiredPhases.length>0&&item.requiredPhases.every(x=>/^[a-z][a-z0-9.-]+$/.test(x))&&item.requiredPhases.includes(roomAnchors[item.kind])&&["original","public-domain-verified","licensed"].includes(item.rights.kind)&&!!item.rights.credit.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(item.rights.reviewedOn)&&(!item.cover||mediaPath(item.cover,"webp|png|jpg"))&&(item.rights.kind==="original"||typeof item.rights.source==="string"&&/^https:\/\//.test(item.rights.source));
 if(!base)return false;
 if(item.kind==="library")return libraryGenres.some(g=>g.id===item.genre)&&["device","approved-course-audio","recorded-book"].includes(item.narration)&&(item.narration!=="recorded-book"||typeof item.recordedAudioRoot==="string"&&/^\/audio\/books\/[a-z0-9-]+\/v[1-9][0-9]*$/.test(item.recordedAudioRoot)&&item.recordedAudioRoot.endsWith("/v"+item.version)&&item.pages.every(p=>p.length<=26))&&item.pages.length>0&&(!item.illustrations||item.illustrations.length===item.pages.length&&item.illustrations.every(a=>mediaPath(a.src,"webp")&&a.alt.length===2&&a.alt.every(Boolean)))&&(!item.titleGlossary||item.titleGlossary.every(g=>validGloss(g,item.title,item.requiredPhases)))&&(!item.questions||item.questions.length===3&&item.questions.every(q=>q.prompt.length===2&&q.prompt.every(Boolean)&&q.choices.length===3&&q.choices.every(c=>c.label.length===2&&c.label.every(Boolean)&&!!c.symbol)&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<3))&&item.pages.every(page=>page.length>0&&page.every(s=>s.text.trim()===s.text&&s.text.length>0&&new TextEncoder().encode(s.text).length<=220&&(!s.speaker||/^[a-z][a-z-]+$/.test(s.speaker))&&(!s.glossary||s.glossary.every(g=>validGloss(g,s.text,item.requiredPhases)))));
 if(item.kind==="cinema")return mediaPath(item.video,"mp4|webm")&&(!item.live||/\.webm$/i.test(item.video)&&mediaPath(item.live.script,"js")&&mediaPath(item.live.data,"js")&&mediaPath(item.live.timing,"json"))&&mediaPath(item.captions,"vtt")&&Object.values(item.supportCaptions??{}).every(p=>mediaPath(p,"vtt"))&&item.transcript.length>0&&item.transcript.every(t=>!!t.trim());
 return /^[a-z][a-z0-9-]+$/.test(item.engine);
}
export function eligibleCollection(items:readonly CollectionItem[],kind:RoomKind,locale:string,approved:readonly string[],engines:ReadonlySet<string>=new Set()){
 const evidence=new Set(approved);
 return items.filter(x=>x.kind===kind&&x.locale===locale&&validCollectionItem(x)&&x.requiredPhases.every(p=>evidence.has(p))&&(x.kind!=="games"||engines.has(x.engine)));
}
export type Difficulty="easy"|"right"|"hard";
export type ItemProgress={seen:boolean;position:number;completed:boolean;difficulty?:Difficulty};
export type CollectionProgress=Record<string,ItemProgress>;
export const collectionKey=(adventure:string,locale:string)=>"lexorune:collections:v1:"+adventure+":"+locale;
export function parseCollectionProgress(raw:unknown):CollectionProgress{
 const out:CollectionProgress=Object.create(null);if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 for(const [key,value] of Object.entries(raw).slice(0,10000)){if(!/^[a-z][a-z0-9-]{1,79}:v[1-9][0-9]*$/.test(key)||!value||typeof value!=="object")continue;const v=value as ItemProgress;if(typeof v.seen==="boolean"&&typeof v.completed==="boolean"&&Number.isFinite(v.position)&&v.position>=0)out[key]={seen:v.seen,completed:v.completed,position:v.position,...(["easy","right","hard"].includes(v.difficulty??"")?{difficulty:v.difficulty as Difficulty}:{})};}
 return out;
}
export function updateCollectionProgress(previous:CollectionProgress,item:CollectionItem,patch:Partial<ItemProgress>):CollectionProgress{
 const key=itemKey(item),before=previous[key]??{seen:false,position:0,completed:false};return {...previous,[key]:{...before,...patch,seen:before.seen||!!patch.seen,completed:before.completed||!!patch.completed}};
}
export function narrationRows(items:readonly CollectionItem[],locale:CollectionLocale){
 return items.flatMap(item=>item.kind==="library"&&item.locale===locale&&item.narration==="approved-course-audio"&&validCollectionItem(item)?item.pages.flatMap(page=>page.map(s=>({text:s.text,bookId:item.id}))) :[]);
}
