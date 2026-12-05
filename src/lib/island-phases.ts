// Generated from curriculum/v1/island.blueprint.json; test enforces parity.
export const islandPhases=[
  {
    "id": "island.greet",
    "title": "Cumprimentar e despedir-se",
    "order": 1,
    "prerequisites": [],
    "icon": "wave",
    "contentVersion": 1
  },
  {
    "id": "island.courtesy",
    "title": "Agradecer e pedir licença",
    "order": 2,
    "prerequisites": [
      "island.greet"
    ],
    "icon": "heart",
    "contentVersion": null
  },
  {
    "id": "island.name",
    "title": "Dizer e perguntar o nome",
    "order": 3,
    "prerequisites": [
      "island.greet",
      "island.courtesy"
    ],
    "icon": "user",
    "contentVersion": null
  },
  {
    "id": "island.repair",
    "title": "Pedir repetição e dizer que não entendeu",
    "order": 4,
    "prerequisites": [
      "island.name"
    ],
    "icon": "repeat",
    "contentVersion": null
  },
  {
    "id": "island.state",
    "title": "Dizer como está",
    "order": 5,
    "prerequisites": [
      "island.name",
      "island.repair"
    ],
    "icon": "smile",
    "contentVersion": null
  },
  {
    "id": "island.identify",
    "title": "Identificar algo",
    "order": 6,
    "prerequisites": [
      "island.courtesy"
    ],
    "icon": "search",
    "contentVersion": null
  },
  {
    "id": "island.have",
    "title": "Dizer o que tem e perguntar",
    "order": 7,
    "prerequisites": [
      "island.identify"
    ],
    "icon": "bag",
    "contentVersion": null
  },
  {
    "id": "island.need",
    "title": "Expressar necessidade e vontade",
    "order": 8,
    "prerequisites": [
      "island.have",
      "island.courtesy"
    ],
    "icon": "drop",
    "contentVersion": null
  },
  {
    "id": "island.location",
    "title": "Perguntar onde fica algo",
    "order": 9,
    "prerequisites": [
      "island.identify",
      "island.need"
    ],
    "icon": "pin",
    "contentVersion": null
  },
  {
    "id": "island.help",
    "title": "Pedir ajuda",
    "order": 10,
    "prerequisites": [
      "island.repair",
      "island.need",
      "island.location"
    ],
    "icon": "help",
    "contentVersion": null
  },
  {
    "id": "island.book",
    "title": "Ler uma história curta",
    "order": 11,
    "prerequisites": [
      "island.greet",
      "island.name",
      "island.need",
      "island.location"
    ],
    "icon": "book",
    "contentVersion": null
  },
  {
    "id": "island.boss",
    "title": "Encontro com o Guardião do Porto",
    "order": 12,
    "prerequisites": [
      "island.greet",
      "island.courtesy",
      "island.name",
      "island.repair",
      "island.state",
      "island.identify",
      "island.have",
      "island.need",
      "island.location",
      "island.help",
      "island.book"
    ],
    "icon": "shield",
    "contentVersion": null
  }
] as const;
export type IslandPhase=typeof islandPhases[number];
export type PhaseState="preparing"|"locked"|"available"|"practised";
export function phaseState(phase:IslandPhase,practised:ReadonlySet<string>,serverApproved:ReadonlySet<string>):PhaseState{
 if(phase.contentVersion===null)return "preparing";
 if(!phase.prerequisites.every(id=>serverApproved.has(id)))return "locked";
 return practised.has(phase.id)?"practised":"available";
}
export function nextPlayable(practised:ReadonlySet<string>,serverApproved:ReadonlySet<string>){
 return islandPhases.find(p=>phaseState(p,practised,serverApproved)==="available");
}
