// Ícones por TIPO de nó do mapa (Gui, 19/12/2026 — Proposta 1 aprovada):
// medalhões flat desenhados em código, fill colorido + contorno escuro grosso,
// simplificados para legibilidade a 44px. Um desenho por tipo, o mesmo em
// todos os mundos; estados são tratamento do medalhão (anel/selo), mantendo
// a cor do tipo. A cabecinha do Lexo NÃO faz parte do desenho: flutua acima
// do nó atual como camada separada nos mapas.
export type MapNodeKind="phase"|"guardian"|"games"|"secret"|"postcard"|"phonetic"|"library"|"cinema"|"disco";
export type MapNodeState="locked"|"available"|"selected"|"completed";
export const mapNodeKinds:readonly MapNodeKind[]=["phase","guardian","games","secret","postcard","phonetic","library","cinema","disco"];
const INK="#2B2D42";
const bg:Record<MapNodeKind,string>={phase:"#FFF3D6",guardian:"#3B2A6B",games:"#E7DEFF",secret:"#FFF0B8",postcard:"#DCEEFF",phonetic:"#DFF5E3",library:"#FFE4D1",cinema:"#45475E",disco:"#E8EAF6"};
function Glyph({kind}:{kind:MapNodeKind}){
 switch(kind){
  case "phase":return <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"><path d="M17 38V11" fill="none"/><path d="M17 12h17l-5 6 5 6H17z" fill="#E4572E"/></g>;
  case "guardian":return <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"><path d="M24 7l13 5v10c0 9-6 14-13 17C17 36 11 31 11 22V12z" fill="#FFD166"/><path d="M31 13L19 30M17 27l4 4M30 12l3-2-1 4z" fill="none" stroke="#5B4B8A"/></g>;
  case "games":return <g stroke={INK} strokeWidth="3"><rect x="11" y="11" width="26" height="26" rx="6" fill="#7C5CBF"/><circle cx="18" cy="18" r="3" fill="#fff" stroke="none"/><circle cx="30" cy="18" r="3" fill="#fff" stroke="none"/><circle cx="24" cy="24" r="3" fill="#fff" stroke="none"/><circle cx="18" cy="30" r="3" fill="#fff" stroke="none"/><circle cx="30" cy="30" r="3" fill="#fff" stroke="none"/></g>;
  case "secret":return <g stroke={INK} strokeWidth="3" strokeLinecap="round"><circle cx="17" cy="29" r="8" fill="#FFC53D"/><path d="M23 23L37 9M32 14l5 5M27 19l4 4" fill="none"/><path d="M12 8l1.6 4L18 14l-4.4 2L12 20l-1.6-4L6 14l4.4-2z" fill="#FFE873" strokeWidth="2"/></g>;
  case "postcard":return <g stroke={INK} strokeWidth="3" strokeLinejoin="round"><rect x="8" y="13" width="32" height="23" rx="3" fill="#4EA8DE"/><path d="M9 15l15 11 15-11" fill="none"/><rect x="31" y="16" width="6" height="7" fill="#FFD166" strokeWidth="2"/></g>;
  case "phonetic":return <g fill="#2E9E5B" stroke={INK} strokeWidth="2.5"><rect x="9" y="19" width="6" height="10" rx="3"/><rect x="18" y="12" width="6" height="24" rx="3"/><rect x="27" y="16" width="6" height="16" rx="3"/><rect x="36" y="21" width="5" height="7" rx="2.5"/></g>;
  case "library":return <g stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M24 14C19 10 13 10 9 12v23c5-2 10-2 15 2 5-4 10-4 15-2V12c-4-2-10-2-15 2z" fill="#F08C3C"/><path d="M24 14v23" fill="none"/><path d="M14 18c3-1 5 0 7 1M14 24c3-1 5 0 7 1M27 19c2-1 4-2 7-1M27 25c2-1 4-2 7-1" fill="none" stroke="#FFF3E0" strokeWidth="2.5" strokeLinecap="round"/></g>;
  case "cinema":return <g stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M9 20h30v17H9z" fill="#F4F1DE"/><path d="M8 20l2-9 30 4-2 7z" fill="#2B2D42"/><path d="M16 12l4 7M26 13l4 7M36 15l3 6" stroke="#fff" strokeWidth="3.5" fill="none"/></g>;
  case "disco":return <g stroke={INK} strokeWidth="2.5"><path d="M24 5v6" strokeLinecap="round"/><circle cx="24" cy="26" r="15" fill="#C9CED6"/><path d="M10 20h28M10 32h28M17 13c-3 8-3 18 0 26M31 13c3 8 3 18 0 26M24 11v30" fill="none" stroke="#8A93A6"/><path d="M40 8v9M40 8l5-2v8" fill="none" stroke="#E4572E" strokeWidth="2.5" strokeLinecap="round"/><circle cx="38" cy="18" r="2.6" fill="#E4572E" stroke="none"/><path d="M6 30v8M6 30l4-1.6V36" fill="none" stroke="#7C5CBF" strokeWidth="2.5" strokeLinecap="round"/><circle cx="4.4" cy="39" r="2.4" fill="#7C5CBF" stroke="none"/></g>;
 }
}
/** Selo de revisão devida: mesmo desenho no nó, no botão circular e no contador. */
export function ReviewSeal({size=20}:{size?:number}){
 return <svg className="review-seal" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="21" fill="#FFD166" stroke={INK} strokeWidth="3"/><path d="M35 24a11 11 0 1 1-3.4-7.8M36 11v8h-8" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function Badge({kind}:{kind:"lock"|"star"}){
 if(kind==="lock")return <span className="map-node-badge badge-lock" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke={INK} strokeWidth="2.6"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#8A93A6" stroke={INK} strokeWidth="2.2"/><circle cx="12" cy="15.5" r="2" fill={INK}/></svg></span>;
 return <span className="map-node-badge badge-star" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6l-6 3.3 1.3-6.7-5-4.7 6.8-.8z" fill="#FFC53D" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/></svg></span>;
}
/**
 * Medalão de nó do mapa. Estados por anel/selo mantendo a cor do tipo:
 * bloqueado cinzento+cadeado; selecionado anel roxo+brilho+escala;
 * concluído estrela dourada. Número da fase no canto; revisão devida com selo.
 */
export function MapNodeIcon({kind,state="available",number,reviewDue=false,large=false}:{kind:MapNodeKind;state?:MapNodeState;number?:number;reviewDue?:boolean;large?:boolean}){
 return <span className={"map-medallion kind-"+kind+" state-"+state+(large?" large":"")} aria-hidden="true">
  <svg viewBox="0 0 48 48" focusable="false"><circle cx="24" cy="24" r="21.5" fill={bg[kind]} stroke={INK} strokeWidth="3"/><Glyph kind={kind}/></svg>
  {number!==undefined&&<span className="map-node-number">{number}</span>}
  {state==="locked"&&<Badge kind="lock"/>}
  {state==="completed"&&<Badge kind="star"/>}
  {reviewDue&&<span className="map-node-review"><ReviewSeal size={19}/></span>}
 </span>;
}
