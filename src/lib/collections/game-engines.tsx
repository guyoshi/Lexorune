import {lazy} from "react";
import type {ComponentType} from "react";
import type {Game} from "./model.ts";
// Add one approved engine at a time; use lazy imports for larger engines.
// Game completion is optional collection metadata, not language mastery.
// Call onStart at actual GO, onEnd when time expires or the round naturally ends,
// onResults when final results appear; onFinish separately records completion.
// No timer or result requirement is imposed on games without them.
export type GameEngineProps={item:Game;vocabularyPool?:readonly string[];active:boolean;onFinish:(won?:boolean)=>void;onStart:()=>void;onEnd:()=>void;onResults:()=>void;onAbort?:()=>void;onExit?:()=>void;onHowTo?:()=>void;firstTime?:boolean};
export const gameEngines:Readonly<Record<string,ComponentType<GameEngineProps>>>=Object.freeze(Object.assign(Object.create(null),{"sound-hunt":lazy(()=>import("../../SoundHunt")),"mercado-encantado":lazy(()=>import("../../MercadoEncantado")),"enchanted-doors":lazy(()=>import("../../EnchantedDoors")),"forest-doors":lazy(()=>import("../../ForestDoors")),"sound-hunt-3":lazy(()=>import("../../SoundHunt3"))}));
export const registeredGameEngines=new Set(Object.keys(gameEngines));
