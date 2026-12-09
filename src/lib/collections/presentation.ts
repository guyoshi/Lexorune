import type {RoomKind} from "./model.ts";
export type RoomEffect="close"|"open"|"page"|"play"|"select";
type Presentation={background:string|null;music:{url:string;volume:number}|null;effects:Partial<Record<RoomEffect,string>>};
// Register only actual supplied, licensed files; null never requests a missing resource.
export const roomPresentation:Record<RoomKind,Presentation>={
 library:{background:null,music:null,effects:{}},
 cinema:{background:null,music:null,effects:{}},
 games:{background:null,music:null,effects:{}}
};
