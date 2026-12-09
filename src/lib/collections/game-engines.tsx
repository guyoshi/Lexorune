import type {ComponentType} from "react";
import type {Game} from "./model.ts";
// Add one approved engine at a time; use lazy imports for larger engines.
// Game completion is optional collection metadata, not language mastery.
export type GameEngineProps={item:Game;active:boolean;onFinish:()=>void};
export const gameEngines:Readonly<Record<string,ComponentType<GameEngineProps>>>=Object.freeze(Object.create(null));
export const registeredGameEngines=new Set(Object.keys(gameEngines));
