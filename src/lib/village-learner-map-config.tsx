import {lazy} from "react";
import {DeferredScreen} from "../DeferredScreen";
import {PhoneticDiscovery} from "../PhoneticDiscovery";
import {VillageLandscape} from "../VillageLandscape";
import type {WorldLearnerMapConfig} from "../WorldLearnerMap";
import {roomAnchors,roomNames} from "./collections/model";
import type {RoomKind} from "./collections/model";
import {villageRoute,villageRoutePath,villageSidePath,villageSpaces} from "./village-preview";
import {villageUnlocked} from "./world-route";
const RoomExperience=lazy(()=>import("../RoomExperience").then(m=>({default:m.RoomExperience})));
// Village (world 2) configuration for the shared WorldLearnerMap engine:
// painted landscape, authored trail/side paths, library/cinema rooms and the
// phonetic secret. Storage key prefix preserved exactly from the former
// VillageLearnerMap so revealed spaces survive the unification.
export const villageLearnerMapConfig:WorldLearnerMapConfig={
 world:"village",
 storageKeyPrefix:"lexorune:village-rooms:",
 sectionClassName:"village-preview",
 mapClassName:"village-map learner-map",
 title:["Vila das Conexões","Village of Connections"],
 lockedMessage:["Conclua o Guardião da Ilha para acessar a Vila.","Complete the Island Guardian to access the Village."],
 prepareLabel:["Preparar a Vila","Prepare the Village"],
 noStageLabel:["Nenhuma fase disponível.","No stage available."],
 discoveryGlyph:"✧",
 unlocked:villageUnlocked,
 layout:variant=>villageRoute(variant),
 spaces:villageSpaces,
 eligibleSpaces:({approved,variant,adventure})=>villageSpaces.filter(s=>(s.kind!=="phonetics"||!!adventure)&&approved.includes(s.parent)&&(variant!=="es-MX"||s.kind==="library"||s.kind==="cinema")),
 spacePosition:space=>space.xy!,
 background:<VillageLandscape/>,
 renderPaths:({visible,spaces,discovered})=><>{visible.length>1&&<><path className="village-route-border" d={villageRoutePath(visible)}/><path className="village-route-line" d={villageRoutePath(visible)}/></>}{spaces.filter(s=>discovered.includes(s.id)).map(s=><path key={s.id} className="village-side-path" d={villageSidePath(s.id)}/>)}</>,
 spacePresentation:space=>space.kind==="library"||space.kind==="cinema"?{label:roomNames[space.kind as RoomKind],icon:space.kind==="library"?"book":"cinema",titleWhenOpen:true}:{titleWhenOpen:true},
 roomKinds:["library","cinema"],
 roomOpenable:(kind,approved)=>approved.includes(roomAnchors[kind as RoomKind]),
 renderRoom:({room,key,variant,adventureId,approved,onReviewPhase,onExit})=><DeferredScreen><RoomExperience key={key+":"+room} kind={room as RoomKind} variant={variant} adventureId={adventureId} approved={approved} onReviewPhase={onReviewPhase} onExit={onExit}/></DeferredScreen>,
 renderDiscovery:({id,adventure,onExit})=>id==="village.secret.phonetics.01"&&adventure?<PhoneticDiscovery adventure={adventure} world="village" onExit={onExit}/>:null
};
