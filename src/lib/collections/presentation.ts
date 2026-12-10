import type {RoomKind} from "./model.ts";
export type RoomEffect="close"|"open"|"page"|"play"|"select"|"start"|"end"|"results";
type Presentation={background:string|null;music:{url:string;volume:number}|null;ambience?:{url:string;volume:number};effects:Partial<Record<RoomEffect,string>>};
// Creator-supplied assets; individual licence verification tracked in SOUND_ASSETS.json.
// A null scene or absent effect deliberately stays silent.
export const roomPresentation:Record<RoomKind,Presentation>={
 library:{background:"/worlds/02-village/locations/library.webp",music:{url:"/audio/music/library.mp3",volume:.12},ambience:{url:"/audio/ambience/library.mp3",volume:.035},effects:{close:"/audio/sfx/library-page-close.mp3",open:"/audio/sfx/library-page-open.mp3",page:"/audio/sfx/library-page-turn.mp3",select:"/audio/sfx/library-book-select.mp3"}},
 cinema:{background:"/worlds/04-city/locations/cinema.webp",music:null,effects:{close:"/audio/sfx/cinema-curtain-close.mp3",open:"/audio/sfx/cinema-curtain-open.mp3",select:"/audio/sfx/cinema-clapper.mp3"}},
 games:{background:"/worlds/03-forest/locations/game-hall.webp",music:null,ambience:{url:"/audio/ambience/game-hall.mp3",volume:.045},effects:{close:"/audio/sfx/games-entry-close.mp3",select:"/audio/sfx/games-select.mp3",start:"/audio/sfx/games-start.mp3",end:"/audio/sfx/games-end.mp3",results:"/audio/sfx/games-results.mp3"}}
};

// Each actual round has one start, one end (timer or natural), and one results reveal.
export type GameSoundEvent="start"|"end"|"results";
export function createGameSoundLifecycle(emit:(event:GameSoundEvent)=>void){
 let state:"idle"|"playing"|"ended"|"results"="idle";
 return (event:GameSoundEvent)=>{
  if(event==="start"&&(state==="idle"||state==="ended"||state==="results"))state="playing";
  else if(event==="end"&&state==="playing")state="ended";
  else if(event==="results"&&state==="ended")state="results";
  else return false;
  emit(event);return true;
 };
}

// Pending creator recordings: use the existing paper sounds until the exact MP3s arrive.
export const bookActionSounds={open:{path:"/audio/sfx/library-book-open.mp3",fallback:roomPresentation.library.effects.open!},finish:{path:"/audio/sfx/library-book-finish.mp3",fallback:roomPresentation.library.effects.close!}} as const;
