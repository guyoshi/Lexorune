import type {RoomKind} from "./model.ts";
export type RoomEffect="close"|"open"|"page"|"play"|"select";
type Presentation={background:string|null;music:{url:string;volume:number}|null;ambience?:{url:string;volume:number};effects:Partial<Record<RoomEffect,string>>};
// Creator-supplied assets; individual licence verification tracked in SOUND_ASSETS.json.
// A null scene or absent effect deliberately stays silent.
export const roomPresentation:Record<RoomKind,Presentation>={
 library:{background:"/worlds/02-village/locations/library.webp",music:{url:"/audio/music/library.mp3",volume:.12},ambience:{url:"/audio/ambience/library.mp3",volume:.035},effects:{close:"/audio/sfx/library-page-close.mp3",open:"/audio/sfx/library-page-open.mp3",page:"/audio/sfx/library-page-turn.mp3",select:"/audio/sfx/library-book-select.mp3"}},
 cinema:{background:"/worlds/04-city/locations/cinema.webp",music:null,effects:{close:"/audio/sfx/cinema-curtain-close.mp3",open:"/audio/sfx/cinema-curtain-open.mp3",select:"/audio/sfx/cinema-clapper.mp3"}},
 games:{background:"/worlds/03-forest/locations/game-hall.webp",music:{url:"/audio/music/game-hall.mp3",volume:.045},effects:{close:"/audio/sfx/games-entry-close.mp3",select:"/audio/sfx/games-select.mp3"}}
};
