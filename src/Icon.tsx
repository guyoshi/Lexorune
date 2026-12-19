import type {ButtonHTMLAttributes,ReactNode} from "react";
import {RuneIcon} from "./RuneIcon";

/**
 * Biblioteca única de ícones do Lexorune (Gui, 18/12/2026).
 * Todos os ícones de interface são SVG vetoriais desenhados em código
 * (src/RuneIcon.tsx), traço consistente, currentColor, aria-hidden.
 * Emoji não é ícone de UI: só permanece como conteúdo pedagógico,
 * bandeira de idioma/país ou ilustração de personagem/objeto em estudo.
 * Tamanhos padronizados: 16 (inline), 20 (botões), 24 (padrão), 32 (destaque).
 */
export const iconSizes={inline:16,button:20,standard:24,highlight:32} as const;
export type IconSize=keyof typeof iconSizes|number;

export function Icon({name,size="standard",className,strokeWidth}:{name:string;size?:IconSize;className?:string;strokeWidth?:number}){
 const px=typeof size==="number"?size:iconSizes[size];
 return <RuneIcon name={name} size={px} className={className} strokeWidth={strokeWidth}/>;
}

/** Botão só-ícone padronizado: alvo ≥44px, nome acessível obrigatório. */
export function IconButton({icon,label,variant="secondary",className,children,...rest}:
 {icon:string;label:string;variant?:"primary"|"secondary"|"ghost";className?:string;children?:ReactNode}
 & Omit<ButtonHTMLAttributes<HTMLButtonElement>,"aria-label">){
 return <button type="button" aria-label={label} title={label}
  className={"icon-button icon-button-"+variant+(className?" "+className:"")} {...rest}>
  <Icon name={icon} size="button"/>{children}</button>;
}

/** Vidas (corações) e estrelas de resultado: vetoriais, nunca emoji. */
export function Lives({lives,total=3}:{lives:number;total?:number}){
 return <span className="lives" role="img" aria-label={String(lives)}>
  {Array.from({length:total},(_,i)=><Icon key={i} name="heart" size="inline" className={i<lives?"life-on":"life-off"}/>)}
 </span>;
}
export function StarRating({stars,total=3}:{stars:number;total?:number}){
 return <div className="hunt-stars" role="img" aria-label={stars+"/"+total}>
  {Array.from({length:total},(_,i)=><span key={i} className={i<stars?"on":""}><Icon name="star" size="button"/></span>)}
 </div>;
}
