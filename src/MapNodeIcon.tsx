import {RuneIcon} from "./RuneIcon";
// Shared map markers: stage status and selection are independent; extras retain their type.
export type MapNodeKind="phase"|"guardian"|"games"|"secret"|"postcard"|"phonetic"|"library"|"cinema"|"disco";
// Selection is independent of completion, locking and review.
export type MapNodeState="locked"|"available"|"completed";
export const mapNodeKinds:readonly MapNodeKind[]=["phase","guardian","games","secret","postcard","phonetic","library","cinema","disco"];
export const mapNodeIconSrc:Record<MapNodeKind,string>={
 phase:"/map-nodes/phase.svg",
 guardian:"/map-nodes/guardian.svg",
 games:"/map-nodes/games.svg",
 secret:"/map-nodes/secret.svg",
 postcard:"/map-nodes/postcard.svg",
 phonetic:"/map-nodes/phonetic.svg",
 library:"/map-nodes/library.svg",
 cinema:"/map-nodes/cinema.svg",
 disco:"/map-nodes/disco.svg",
};
// Concluído dourado só para tipos que se concluem. Jogos, cinema, biblioteca
// e discoteca são eventos fixos opcionais, sem estado concluído (Gui).
export const mapNodeCompletableKinds:readonly MapNodeKind[]=["phase","guardian","secret","postcard","phonetic"];
export const mapNodeCompletedSrc:Partial<Record<MapNodeKind,string>>=Object.fromEntries(mapNodeCompletableKinds.map(k=>[k,"/map-nodes/"+k+"-completed.svg"]));
const INK="#2B2D42";
/** Cor única de revisão em todo o app (Gui, 19/12/2026): turquesa vivo,
 * nunca dourado — dourado é concluído. Fonte única: selo do nó, botão
 * circular, contador e glifo reviewagain usam --review / REVIEW_COLOR. */
export const REVIEW_COLOR="#0E9594";
/** Selo de revisão devida: mesmo desenho no nó, no botão circular e no contador. */
export function ReviewSeal({size=20}:{size?:number}){
 return <svg className="review-seal" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="21" fill={REVIEW_COLOR} stroke={INK} strokeWidth="3"/><path d="M35 24a11 11 0 1 1-3.4-7.8M36 11v8h-8" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function LockBadge(){
 return <span className="map-node-badge badge-lock" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke={INK} strokeWidth="2.6"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#8A93A6" stroke={INK} strokeWidth="2.2"/><circle cx="12" cy="15.5" r="2" fill={INK}/></svg></span>;
}
export function MapNodeIcon({kind,state="available",selected=false,number,reviewDue=false,large=false}:{kind:MapNodeKind;state?:MapNodeState;selected?:boolean;number?:number;reviewDue?:boolean;large?:boolean}){
 const completed=state==="completed"&&mapNodeCompletedSrc[kind]!==undefined;
 const shown=state==="completed"&&!completed?"available":state;
 const isSelected=selected&&state!=="locked";
 const isStage=kind==="phase"||kind==="guardian";
 const glyph:Record<string,string>={games:"dice",secret:"chat",postcard:"clipboard",phonetic:"sound",library:"book",cinema:"cinema",disco:"music"};
 return <span className={"map-medallion kind-"+kind+" state-"+shown+(isSelected?" is-selected":"")+(large?" large":"")} aria-hidden="true">
  {isSelected&&<span className="map-fox" aria-hidden="true"><i/><i/><b/></span>}
  {isStage?<span className="map-stamp">{kind==="phase"?<span className="stamp-number">{number}</span>:<svg className="stamp-lantern" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5V3h6v2M8 6h8l2 4v9H6v-9zM6 10h12M9 19v2h6v-2M12 12v4"/></svg>}</span>:<span className="map-extra-glyph"><RuneIcon name={glyph[kind]??"sparkles"}/></span>}
  {state==="locked"&&<LockBadge/>}
  {reviewDue&&<span className="map-node-review"><ReviewSeal size={21}/></span>}
 </span>;
}
