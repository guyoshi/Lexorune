import type {Film} from "./model.ts";
// Lexoland Film 002 (Mundo 2, Vila das Conexões). Animação original com personagens e cenários da biblioteca _shared; voices Fish Audio (ver docs/management/FISH_AUDIO_COSTS.md).
// Visual único desenhado ao vivo (film.js) + áudio Opus por idioma; sem MP4. es-ES entra quando tiver voz própria (o modelo v-profile-help usa "conducir").
const root="/collections/films/welcome-to-our-village";
const transcript={
 en:["Lexo: Welcome to our village!","Charlie: My name is Charlie and I live here.","Charlie: Where are you from?","Oliver: I'm from Brazil.","Oliver: I speak English.","Oliver: Are there any shops near here?","Charlie: There aren't any shops here.","Charlie: There's a table in the room.","Oliver: Whose book is this?","Charlie: It's yours.","Charlie: The bag is under the chair.","Charlie: The book is on the table.","Charlie: Can you cook?","Oliver: I can cook but I can't drive.","Charlie: I can help you.","Lexo: They're our friends."],
 es:["Lexo: ¡Bienvenido a nuestro pueblo!","Chispín: Me llamo Chispín y vivo aquí.","Chispín: ¿De dónde eres?","Saltín: Soy de Brasil.","Saltín: Hablo inglés.","Saltín: ¿Hay tiendas cerca de aquí?","Chispín: No hay tiendas aquí.","Chispín: Hay una mesa en la habitación.","Saltín: ¿De quién es este libro?","Chispín: Es tuyo.","Chispín: La mochila está debajo de la silla.","Chispín: El libro está sobre la mesa.","Chispín: ¿Sabes cocinar?","Saltín: Sé cocinar, pero no sé manejar.","Chispín: Puedo ayudarte.","Lexo: Son nuestros amigos."]
} as const;
export const welcomeVillageFilms:readonly Film[]=(["en-GB","en-US","es-MX"] as const).map(locale=>{
 const lang=locale.startsWith("es")?"es":"en";
 return {kind:"cinema",category:"daily-life",id:"welcome-to-our-village-"+locale.toLowerCase(),version:1,locale,
  title:lang==="es"?"Bienvenido a nuestro pueblo":"Welcome to our village",
  description:["Lexo, Charlie e Oliver se apresentam na vila: de onde vêm, o que há na sala e o que sabem fazer.","Lexo, Charlie and Oliver meet in the village: where they are from, what is in the room and what they can do."],
  minutes:1,requiredPhases:["village.identity","village.people","village.home","village.objects","village.ability","village.profile"],
  rights:{kind:"original",credit:"© Lexorune",reviewedOn:"2026-12-11"},cover:root+"/poster.webp",
  video:root+"/welcome-to-our-village."+lang+".webm",live:{script:root+"/film.js",data:root+"/film-data.js",timing:root+"/timing/"+lang+".json"},captions:root+"/welcome-to-our-village."+lang+".vtt",supportCaptions:{pt:root+"/welcome-to-our-village.pt-BR.vtt",en:root+"/welcome-to-our-village.en.vtt"},transcript:transcript[lang]};
});
