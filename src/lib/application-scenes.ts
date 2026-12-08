// Original world art is reused as atmosphere; foreground illustrations represent everyday tasks.
// A future AI may select an allowlisted ID, never inject a URL or fabricate a matching image.
export const applicationScenes={
  "bakery": {
    "phase": "island.greet",
    "label": [
      "Padaria",
      "Bakery"
    ],
    "light": "/worlds/fase-1-praca-das-boas-vindas-claro.webp",
    "dark": "/worlds/fase-1-praca-das-boas-vindas-escuro.webp"
  },
  "street": {
    "phase": "island.courtesy",
    "label": [
      "Rua da vila",
      "Village street"
    ],
    "light": "/worlds/fase-1-praca-das-boas-vindas-claro.webp",
    "dark": "/worlds/fase-1-praca-das-boas-vindas-escuro.webp"
  },
  "meetup": {
    "phase": "island.name",
    "label": [
      "Encontro de viajantes",
      "Travellers' gathering"
    ],
    "light": "/worlds/fase-orchard-claro.webp",
    "dark": "/worlds/fase-orchard-escuro.webp"
  },
  "information": {
    "phase": "island.repair",
    "label": [
      "Balcão de informações",
      "Information desk"
    ],
    "light": "/worlds/fase-pier-claro.webp",
    "dark": "/worlds/fase-pier-escuro.webp"
  },
  "walk": {
    "phase": "island.state",
    "label": [
      "Fim de uma caminhada",
      "After a walk"
    ],
    "light": "/worlds/fase-orchard-claro.webp",
    "dark": "/worlds/fase-orchard-escuro.webp"
  },
  "map": {
    "phase": "island.identify",
    "label": [
      "Mapa de viagem",
      "Travel map"
    ],
    "light": "/worlds/fase-market-claro.webp",
    "dark": "/worlds/fase-market-escuro.webp"
  },
  "trail": {
    "phase": "island.have",
    "label": [
      "Trilha",
      "Walking trail"
    ],
    "light": "/worlds/fase-orchard-claro.webp",
    "dark": "/worlds/fase-orchard-escuro.webp"
  },
  "cafe": {
    "phase": "island.need",
    "label": [
      "Café à beira-mar",
      "Seaside café"
    ],
    "light": "/worlds/fase-pier-claro.webp",
    "dark": "/worlds/fase-pier-escuro.webp"
  },
  "station": {
    "phase": "island.location",
    "label": [
      "Estação",
      "Railway station"
    ],
    "light": "/worlds/fase-crossroads-claro.webp",
    "dark": "/worlds/fase-crossroads-escuro.webp"
  },
  "help": {
    "phase": "island.help",
    "label": [
      "Caminho desconhecido",
      "Unfamiliar road"
    ],
    "light": "/worlds/fase-lighthouse-claro.webp",
    "dark": "/worlds/fase-lighthouse-escuro.webp"
  },
  "note": {
    "phase": "island.book",
    "label": [
      "Bilhete de viagem",
      "Travel note"
    ],
    "light": "/worlds/fase-book-claro.webp",
    "dark": "/worlds/fase-book-escuro.webp"
  },
  "city": {
    "phase": "island.boss",
    "label": [
      "Chegada à cidade",
      "Arrival in town"
    ],
    "light": "/worlds/fase-crossroads-claro.webp",
    "dark": "/worlds/fase-crossroads-escuro.webp"
  }
} as const;
export type ApplicationSceneId=keyof typeof applicationScenes;
export function applicationScene(id:unknown){return typeof id==="string"&&Object.hasOwn(applicationScenes,id)?applicationScenes[id as ApplicationSceneId]:null;}
export function sceneForPhase(phase:string):ApplicationSceneId|null{return (Object.keys(applicationScenes) as ApplicationSceneId[]).find(id=>applicationScenes[id].phase===phase)??null;}
