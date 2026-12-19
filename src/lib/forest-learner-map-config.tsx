import type {WorldLearnerMapConfig} from "../WorldLearnerMap";
import {forestEligible,forestSpaces} from "./forest-discoveries";
import {forestRoute,forestSpacePosition} from "./forest-preview";
import {guardianScene} from "./guardian-scenes";
import {forestUnlocked} from "./world-route";
import "../forest-map.css";
// Forest (world 3) configuration for the shared WorldLearnerMap engine: own
// landscape art, straight trail polyline, computed space positions and the
// Guardian node. Storage key prefix preserved exactly from the former
// ForestLearnerMap so revealed spaces survive the unification.
export const forestLearnerMapConfig:WorldLearnerMapConfig={
 world:"forest",
 storageKeyPrefix:"lexorune:forest-rooms:",
 sectionClassName:"village-preview forest-preview",
 mapClassName:"village-map forest-map learner-map",
 title:["Floresta do Relógio","Clockwood Forest"],
 lockedMessage:["Conclua a Vila para acessar a Floresta.","Complete the Village to access the Forest."],
 prepareLabel:["Preparar a Floresta","Prepare the Forest"],
 noStageLabel:["Nenhuma fase disponível agora.","No stage available right now."],
 discoveryGlyph:"✦",
 unlocked:forestUnlocked,
 layout:variant=>forestRoute(variant),
 spaces:forestSpaces,
 eligibleSpaces:({approved,variant})=>forestSpaces.filter(s=>forestEligible(s.parent,approved,true)&&variant!=="es-MX"),
 spacePosition:(space,variant)=>forestSpacePosition(space.parent,variant,forestSpaces.findIndex(x=>x.parent===space.parent)+forestSpaces.filter(x=>x.parent===space.parent).findIndex(x=>x.id===space.id)),
 background:<img className="village-landscape" src="/worlds/03-forest/map/map.webp" width={1672} height={941} alt="" aria-hidden="true" draggable={false}/>,
 renderPaths:({visible})=>visible.length>1?<><polyline className="village-route-border" points={visible.map(p=>p.xy.join(",")).join(" ")}/><polyline className="village-route-line" points={visible.map(p=>p.xy.join(",")).join(" ")}/></>:null,
 extraNode:{phaseId:"forest.boss",label:["Guardião do Relógio","Clock Keeper"],xy:guardianScene("forest").spot,glyph:"⚔"}
};
