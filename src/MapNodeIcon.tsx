// Ícones por TIPO de nó do mapa (Gui, 19/12/2026 — folha aprovada):
// medalhões em imagem recortados da folha que o Gui aprovou, um asset por
// tipo em public/map-nodes/ (SVG com a imagem WebP embutida, porque a
// publicação no GitHub só aceita texto), o mesmo em todos os mundos (fonte única:
// trocar o asset muda todos os mapas). Estados são tratamento do medalhão
// (anel/selo/cinza), mantendo a cor do tipo — exceto concluído, que troca
// para a variante dourada em dois tons (desenho claro, fundo profundo, sem
// estrelinha; scripts/map-node-completed.py). O número da fase fica DENTRO
// do medalhão, em selo circular na parte inferior. A cabecinha do Lexo NÃO
// faz parte do desenho: flutua acima do nó atual como camada separada.
export type MapNodeKind="phase"|"guardian"|"games"|"secret"|"postcard"|"phonetic"|"library"|"cinema"|"disco";
// Seleção é ortogonal ao estado: fase concluída selecionada continua
// dourada, só ganha anel/brilho/escala por cima (bug reportado pelo Gui).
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
/**
 * Medalão de nó do mapa. Estados por anel/selo mantendo a cor do tipo:
 * bloqueado cinzento+cadeado; selecionado (ortogonal) anel roxo+brilho+escala
 * sobre qualquer estado — concluída selecionada fica dourada com o anel;
 * concluído medalhão inteiro dourado em dois tons (desenho claro, fundo
 * profundo), sem estrela. Número da fase dentro do medalhão, em selo
 * circular inferior; revisão devida com selo no canto.
 */
export function MapNodeIcon({kind,state="available",selected=false,number,reviewDue=false,large=false}:{kind:MapNodeKind;state?:MapNodeState;selected?:boolean;number?:number;reviewDue?:boolean;large?:boolean}){
 const completed=state==="completed"&&mapNodeCompletedSrc[kind]!==undefined;
 const shown=state==="completed"&&!completed?"available":state;
 const isSelected=selected&&state!=="locked";
 return <span className={"map-medallion kind-"+kind+" state-"+shown+(isSelected?" is-selected":"")+(large?" large":"")} aria-hidden="true">
  <img src={completed?mapNodeCompletedSrc[kind]:mapNodeIconSrc[kind]} alt="" width={256} height={256} draggable={false}/>
  {number!==undefined&&<span className="map-node-number">{number}</span>}
  {state==="locked"&&<LockBadge/>}
  {reviewDue&&<span className="map-node-review"><ReviewSeal size={21}/></span>}
 </span>;
}
