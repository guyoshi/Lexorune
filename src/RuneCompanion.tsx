import type {ReactNode,SyntheticEvent} from "react";
// Lexo, mascote oficial (raposa de olhos azul e verde), é a voz de ensino estável. Arte: public/mascot.
// A cabeça fica dentro do balão. `face` escolhe a expressão (public/mascot/lexo-head-<face>.webp); sem o arquivo, usa a padrão.
const fallback="/mascot/lexo-head-128.webp";
function onFace(e:SyntheticEvent<HTMLImageElement>){const img=e.currentTarget;if(img.dataset.fb)return;img.dataset.fb="1";img.removeAttribute("srcset");img.src=fallback;}
export function RuneCompanion({children,mood="guide",face,side="left"}:{children:ReactNode;mood?:"guide"|"encourage"|"correct";face?:string;side?:"left"|"right"}){
 const src=face?`/mascot/lexo-head-${face}.webp`:fallback;
 return <div className={"rune-dialogue rune-"+mood} data-speaker="lexo">
 <div className={"rune-bubble rune-side-"+side}>
 <img className="lexo-head" src={src} {...(face?{}:{srcSet:"/mascot/lexo-head-128.webp 1x, /mascot/lexo-head.webp 2x"})} width="48" height="48" alt="" aria-hidden="true" decoding="async" draggable={false} onError={onFace}/>
 <div className="rune-text"><strong className="rune-name">Lexo</strong><div>{children}</div></div>
 </div>
 </div>;
}
