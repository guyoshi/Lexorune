import type {RoomKind} from "./model.ts";
export type RoomEffect="close"|"open"|"page"|"play"|"select";
type Presentation={background:string|null;music:{url:string;volume:number}|null;effects:Partial<Record<RoomEffect,string>>};
// Register only actual supplied, licensed files; null never requests a missing resource.
export const roomPresentation:Record<RoomKind,Presentation>={
 library:{background:"/worlds/02-village/locations/library.webp",music:null,effects:{}},
 cinema:{background:"/worlds/04-city/locations/cinema.webp",music:null,effects:{}},
 games:{background:"/worlds/03-forest/locations/game-hall.webp",music:null,effects:{}}
};
