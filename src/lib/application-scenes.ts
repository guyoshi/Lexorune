import {islandSceneImages} from "./worlds/island/scenes.ts";
// Original world art is reused as atmosphere; foreground illustrations represent everyday tasks.
// A future AI may select an allowlisted ID, never inject a URL or fabricate a matching image.
export const applicationScenes={
  "bakery": {
    "phase": "island.greet",
    "label": [
      "Padaria",
      "Bakery"
    ],
    ...islandSceneImages("welcomeSquare")
  },
  "street": {
    "phase": "island.courtesy",
    "label": [
      "Rua da vila",
      "Village street"
    ],
    ...islandSceneImages("welcomeSquare")
  },
  "meetup": {
    "phase": "island.name",
    "label": [
      "Encontro de viajantes",
      "Travellers' gathering"
    ],
    ...islandSceneImages("orchard")
  },
  "information": {
    "phase": "island.repair",
    "label": [
      "Balcão de informações",
      "Information desk"
    ],
    ...islandSceneImages("pier")
  },
  "walk": {
    "phase": "island.state",
    "label": [
      "Fim de uma caminhada",
      "After a walk"
    ],
    ...islandSceneImages("orchard")
  },
  "map": {
    "phase": "island.identify",
    "label": [
      "Mapa de viagem",
      "Travel map"
    ],
    ...islandSceneImages("market")
  },
  "trail": {
    "phase": "island.have",
    "label": [
      "Trilha",
      "Walking trail"
    ],
    ...islandSceneImages("orchard")
  },
  "cafe": {
    "phase": "island.need",
    "label": [
      "Café à beira-mar",
      "Seaside café"
    ],
    ...islandSceneImages("pier")
  },
  "station": {
    "phase": "island.location",
    "label": [
      "Estação",
      "Railway station"
    ],
    ...islandSceneImages("crossroads")
  },
  "help": {
    "phase": "island.help",
    "label": [
      "Caminho desconhecido",
      "Unfamiliar road"
    ],
    ...islandSceneImages("lighthouse")
  },
  "note": {
    "phase": "island.book",
    "label": [
      "Bilhete de viagem",
      "Travel note"
    ],
    ...islandSceneImages("book")
  },
  "city": {
    "phase": "island.boss",
    "label": [
      "Chegada à cidade",
      "Arrival in town"
    ],
    ...islandSceneImages("crossroads")
  }
} as const;
export type ApplicationSceneId=keyof typeof applicationScenes;
export function applicationScene(id:unknown){return typeof id==="string"&&Object.hasOwn(applicationScenes,id)?applicationScenes[id as ApplicationSceneId]:null;}
export function sceneForPhase(phase:string):ApplicationSceneId|null{return (Object.keys(applicationScenes) as ApplicationSceneId[]).find(id=>applicationScenes[id].phase===phase)??null;}
