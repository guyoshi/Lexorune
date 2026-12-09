// Shared visual assets for all Island language routes. Do not infer access from this catalog.
export type PhaseScene={light:string;dark:string;lightBase:string;darkBase:string};
// One scene per physical environment, independent of phase, language and theme selection.
const islandSceneArt={
  "welcomeSquare": {
    "light": "/worlds/fase-1-praca-das-boas-vindas-claro.webp",
    "dark": "/worlds/fase-1-praca-das-boas-vindas-escuro.webp",
    "lightBase": "#fde8d7",
    "darkBase": "#a692a6"
  },
  "orchard": {
    "light": "/worlds/fase-orchard-claro.webp",
    "dark": "/worlds/fase-orchard-escuro.webp",
    "lightBase": "#a6e3fa",
    "darkBase": "#537c92"
  },
  "pier": {
    "light": "/worlds/fase-pier-claro.webp",
    "dark": "/worlds/fase-pier-escuro.webp",
    "lightBase": "#aedfe0",
    "darkBase": "#5f73af"
  },
  "market": {
    "light": "/worlds/fase-market-claro.webp",
    "dark": "/worlds/fase-market-escuro.webp",
    "lightBase": "#bcd6b6",
    "darkBase": "#656c9b"
  },
  "crossroads": {
    "light": "/worlds/fase-crossroads-claro.webp",
    "dark": "/worlds/fase-crossroads-escuro.webp",
    "lightBase": "#addcf0",
    "darkBase": "#5878a6"
  },
  "lighthouse": {
    "light": "/worlds/fase-lighthouse-claro.webp",
    "dark": "/worlds/fase-lighthouse-escuro.webp",
    "lightBase": "#bbe6fd",
    "darkBase": "#48688f"
  },
  "book": {
    "light": "/worlds/fase-book-claro.webp",
    "dark": "/worlds/fase-book-escuro.webp",
    "lightBase": "#bfdbc4",
    "darkBase": "#536d96"
  },
  "guardian": {
    "light": "/worlds/fase-guardian-claro.webp",
    "dark": "/worlds/fase-guardian-escuro.webp",
    "lightBase": "#a7d4bc",
    "darkBase": "#5371b2"
  }
} satisfies Record<string,PhaseScene>;
const phaseSceneIds={
  "island.greet": "welcomeSquare",
  "island.courtesy": "welcomeSquare",
  "island.name": "orchard",
  "island.repair": "pier",
  "island.state": "orchard",
  "island.identify": "market",
  "island.have": "market",
  "island.need": "market",
  "island.location": "crossroads",
  "island.help": "lighthouse",
  "island.book": "book",
  "island.boss": "guardian"
} as const satisfies Record<string,keyof typeof islandSceneArt>;
// Preserve the existing public shape and independent scene objects for each phase.
export const islandPhaseScenes:Record<string,PhaseScene>=Object.fromEntries(Object.entries(phaseSceneIds).map(([id,scene])=>[id,{...islandSceneArt[scene]}]));
