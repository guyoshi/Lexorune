// Cena padrão do Guardião de cada mundo (chegada → derrota → resgate → atlas). O motor visual é único
// (IslandGuardianCinematic); cada mundo novo só acrescenta uma entrada aqui. Ver docs/game/GUARDIAN_CONVERSATION_AND_CINEMATICS.md.
export type GuardianLang="en"|"es";
export type GuardianScene={
 id:string;
 /** Fundo da chegada (sem personagens). */
 background:string;
 /** Mapa do mundo em que o Guardião é derrotado e coordenadas (%) do ponto da fase do Guardião. */
 map:string;spot:readonly [number,number];
 /** Arte do Guardião (opcional, PNG/WebP com fundo transparente, de frente). Sem ela a cena usa só fumaça e luz. */
 guardian?:{image:string;/** busto para o balão de diálogo (opcional) */portrait?:string;name:Record<GuardianLang,string>};
 /** Habitante resgatado: retrato (arte final, fundo transparente, pose feliz) e nome por idioma-alvo. */
 resident:{image:string;name:Record<GuardianLang,string>};
 /** Falas no idioma-alvo; a glosa na interface vem das traduções do componente. */
 lines:Record<GuardianLang,{greeting:string;no:string;thanks:string}>;
 /** Lugar que abre no atlas (nome por idioma de interface/alvo). */
 next:{pt:string;en:string;es:string};
};
export const GUARDIAN_SCENES:Record<string,GuardianScene>={
 island:{
  id:"island",background:"/worlds/01-island/backgrounds/guardian-light.webp",map:"/worlds/01-island/map/map.webp",spot:[87.6,63.8],
  guardian:{image:"/worlds/01-island/guardian/guardian.webp",portrait:"/worlds/01-island/guardian/guardian-portrait.webp",name:{en:"The Keeper",es:"El Guardián"}},
  resident:{image:"/worlds/02-village/lexovila/npc/oliver-rescued.webp",name:{en:"Oliver",es:"Saltín"}},
  lines:{en:{greeting:"I guard this place. I have a prisoner.",no:"No!",thanks:"Thank you! A friend is still in another world. I'm going back to Lexoville!"},
   es:{greeting:"Custodio este lugar. Tengo a alguien prisionero.",no:"¡No!",thanks:"¡Gracias! Un amigo sigue en otro mundo. ¡Me vuelvo a Lexovilla!"}},
  next:{pt:"Lexovila",en:"Lexoville",es:"Lexovilla"}
 },
 village:{
  id:"village",background:"/worlds/02-village/map/map-rooms-v2.svg",map:"/worlds/02-village/map/map-rooms-v2.svg",spot:[93,37],
  guardian:{image:"/worlds/02-village/guardian/guardian.webp",portrait:"/worlds/02-village/guardian/guardian-portrait.webp",name:{en:"The Village Keeper",es:"El Guardián de la Villa"}},
  resident:{image:"/worlds/02-village/lexovila/npc/charlie-rescued.webp",name:{en:"Charlie",es:"Chispín"}},
  lines:{en:{greeting:"I guard this place. I have a prisoner.",no:"No!",thanks:"Thank you! A friend is still in another world. I’m going back to Lexoville!"},es:{greeting:"Custodio este lugar. Tengo a alguien prisionero.",no:"¡No!",thanks:"¡Gracias! Un amigo sigue en otro mundo. ¡Me vuelvo a Lexovilla!"}},
  next:{pt:"Lexovila",en:"Lexoville",es:"Lexovilla"}
 },
 forest:{
  id:"forest",background:"/worlds/03-forest/backgrounds/guardian-light.webp",map:"/worlds/03-forest/map/map.webp",spot:[91,24],
  guardian:{image:"/worlds/03-forest/guardian/guardian.webp",portrait:"/worlds/03-forest/guardian/guardian-portrait.webp",name:{en:"The Clock Keeper",es:"El Guardián del Reloj"}},
  resident:{image:"/worlds/03-forest/guardian/hazel-rescued.webp",name:{en:"Hazel",es:"Avellana"}},
  lines:{en:{greeting:"I keep this clock. I have a prisoner.",no:"No!",thanks:"Thank you! Now the clock can move again!"},es:{greeting:"Cuido este reloj. Tengo a alguien prisionero.",no:"¡No!",thanks:"¡Gracias! ¡Ahora el reloj puede andar otra vez!"}},
  next:{pt:"Floresta",en:"the Forest",es:"el Bosque"}
 }
};
export const guardianScene=(id?:string):GuardianScene=>GUARDIAN_SCENES[id||"island"]||GUARDIAN_SCENES.island;
