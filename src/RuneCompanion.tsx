import type {ReactNode} from "react";
// Stable teaching speaker; monogram is deliberately not the final character artwork.
export function RuneCompanion({children,mood="guide"}:{children:ReactNode;mood?:"guide"|"encourage"|"correct"}){
 return <div className={"rune-dialogue rune-"+mood} data-speaker="rune">
 <span className="rune-placeholder" aria-hidden="true">R</span>
 <div className="rune-bubble"><strong className="rune-name">Rune</strong><div>{children}</div></div>
 </div>;
}
