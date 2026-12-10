import {cinemaSourcesFor} from "./lib/collections/cinema-sources";
import {useState} from "react";
import {useUi} from "./lib/i18n";
import {RoomExperience} from "./RoomExperience";
import {roomNames,roomAnchors} from "./lib/collections/model";
import type {RoomKind,CollectionLocale} from "./lib/collections/model";
import {mercadoPreviewGames} from "./lib/collections/mercado-encantado";
import {collectionCatalogue} from "./lib/collections/catalogue";
import {RuneIcon} from "./RuneIcon";
export function StudioSpaces({onAudio}:{onAudio:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<CollectionLocale>("en-GB"),[room,setRoom]=useState<RoomKind|null>(null);
 const kinds:RoomKind[]=["library","cinema","games"];
 // Simulated evidence is deliberately local to the authenticated Studio preview.
 const previewCatalogue=[...collectionCatalogue,...mercadoPreviewGames];
 const approved=[...new Set([...Object.values(roomAnchors),...previewCatalogue.filter(x=>x.locale===variant).flatMap(x=>x.requiredPhases)])];
 return <section><h2>{l("Espaços opcionais","Optional spaces")}</h2><p className="hint">{l("Prévia editorial: testa os ambientes e conteúdos aprovados, sem gravar progresso de aluno.","Editorial preview: test rooms and approved content without saving learner progress.")}</p><label>{l("Variante","Variety")}<select value={variant} onChange={e=>setVariant(e.target.value as CollectionLocale)}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label>{kinds.map(kind=><div key={kind} className="studio-card"><h3>{l(...roomNames[kind])}</h3><p>{previewCatalogue.filter(x=>x.kind===kind&&x.locale===variant).length} {l("itens disponíveis na prévia","items available in preview")}{kind==="cinema"&&<> · {cinemaSourcesFor(variant).length} {l("sessões externas","external screenings")}</>}</p><button type="button" className="secondary icon-action" onClick={()=>setRoom(kind)}><RuneIcon name={kind==="library"?"book":kind==="cinema"?"play":"smile"}/>{l("Entrar (prévia)","Enter (preview)")}</button></div>)}<button type="button" className="secondary" onClick={onAudio}>{l("Preparar narração no admin de áudio","Prepare narration in audio admin")}</button>{room&&<RoomExperience key={room+variant} kind={room} variant={variant} approved={approved} preview previewItems={room==="games"?previewCatalogue:undefined} onExit={()=>setRoom(null)}/>}</section>;
}
