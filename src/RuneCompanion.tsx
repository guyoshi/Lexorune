import type {ReactNode} from "react";
// Lexo, mascote oficial (raposa de olhos azul e verde), é a voz de ensino estável. Arte: public/mascot.
export function RuneCompanion({children,mood="guide"}:{children:ReactNode;mood?:"guide"|"encourage"|"correct"}){
 return <div className={"rune-dialogue rune-"+mood} data-speaker="lexo">
 <img className="lexo-head" src="/mascot/lexo-head-128.webp" srcSet="/mascot/lexo-head-128.webp 1x, /mascot/lexo-head.webp 2x" width="56" height="56" alt="" aria-hidden="true" decoding="async" draggable={false}/>
 <div className="rune-bubble"><strong className="rune-name">Lexo</strong><div>{children}</div></div>
 </div>;
}
