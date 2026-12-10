import type {Film} from "./model.ts";
// Lexoland Film 001 (I-059). Original animation; voices Fish Audio (see docs/management/FISH_AUDIO_COSTS.md).
// Visual único desenhado ao vivo (film.js) + áudio Opus por idioma; sem MP4.
const root="/collections/films/a-glass-of-water";
const transcript={
 en:["Barista: Good morning!","Ana: Good morning!","Ana: I'd like water, please.","Barista: Here you are.","Ana: Thank you!","Ana: I'm lost.","Ana: Can you help me?","Ana: Where is the station?","Barista: There!","Ana: Thank you very much!","Barista: Goodbye!"],
 es:["Camarero: ¡Buenos días!","Ana: ¡Buenos días!","Ana: Quisiera agua, por favor.","Camarero: Aquí tiene.","Ana: ¡Gracias!","Ana: Estoy perdida.","Ana: ¿Puede ayudarme?","Ana: ¿Dónde está la estación?","Camarero: ¡Allí!","Ana: ¡Muchas gracias!","Camarero: ¡Adiós!"]
} as const;
export const glassOfWaterFilms:readonly Film[]=(["en-GB","en-US","es-ES","es-MX"] as const).map(locale=>{
 const lang=locale.startsWith("es")?"es":"en";
 return {kind:"cinema",category:"daily-life",id:"a-glass-of-water-"+locale.toLowerCase(),version:1,locale,
  title:lang==="es"?"Un vaso de agua":"A Glass of Water",
  description:["Ana pede água num café de Lexoland e descobre o caminho para a estação.","Ana asks for water in a Lexoland café and finds the way to the station."],
  minutes:1,requiredPhases:["island.greet","island.courtesy","island.need","island.help","island.location","village.objects","city.menu"],
  rights:{kind:"original",credit:"© Lexorune",reviewedOn:"2026-12-10"},cover:root+"/poster.webp",
  video:root+"/a-glass-of-water."+lang+".webm",live:{script:root+"/film.js",data:root+"/film-data.js",timing:root+"/timing/"+lang+".json"},captions:root+"/a-glass-of-water."+lang+".vtt",supportCaptions:{pt:root+"/a-glass-of-water.pt-BR.vtt",en:root+"/a-glass-of-water.en.vtt"},transcript:transcript[lang]};
});
