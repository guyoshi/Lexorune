// Shared visual assets for all Island language routes. Do not infer access from this catalog.
export type PhaseScene={light:string;dark:string;lightBase:string;darkBase:string};
// One scene per physical environment, independent of phase, language and theme selection.
const islandSceneArt={
  "welcomeSquare": {
    "light": "/worlds/01-island/backgrounds/praca-das-boas-vindas-light.webp",
    "dark": "/worlds/01-island/backgrounds/praca-das-boas-vindas-dark.webp",
    "lightBase": "#fde8d7",
    "darkBase": "#a692a6"
  },
  "orchard": {
    "light": "/worlds/01-island/backgrounds/orchard-light.webp",
    "dark": "/worlds/01-island/backgrounds/orchard-dark.webp",
    "lightBase": "#a6e3fa",
    "darkBase": "#537c92"
  },
  "pier": {
    "light": "/worlds/01-island/backgrounds/pier-light.webp",
    "dark": "/worlds/01-island/backgrounds/pier-dark.webp",
    "lightBase": "#aedfe0",
    "darkBase": "#5f73af"
  },
  "market": {
    "light": "/worlds/01-island/backgrounds/market-light.webp",
    "dark": "/worlds/01-island/backgrounds/market-dark.webp",
    "lightBase": "#bcd6b6",
    "darkBase": "#656c9b"
  },
  "crossroads": {
    "light": "/worlds/01-island/backgrounds/crossroads-light.webp",
    "dark": "/worlds/01-island/backgrounds/crossroads-dark.webp",
    "lightBase": "#addcf0",
    "darkBase": "#5878a6"
  },
  "lighthouse": {
    "light": "/worlds/01-island/backgrounds/lighthouse-light.webp",
    "dark": "/worlds/01-island/backgrounds/lighthouse-dark.webp",
    "lightBase": "#bbe6fd",
    "darkBase": "#48688f"
  },
  "book": {
    "light": "/worlds/01-island/backgrounds/book-light.webp",
    "dark": "/worlds/01-island/backgrounds/book-dark.webp",
    "lightBase": "#bfdbc4",
    "darkBase": "#536d96"
  },
  "guardian": {
    "light": "/worlds/01-island/backgrounds/guardian-light.webp",
    "dark": "/worlds/01-island/backgrounds/guardian-dark.webp",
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

// Allowlisted backdrop lookup shared by oral missions; does not expose a URL override.
export function islandSceneImages(id:keyof typeof islandSceneArt){const {light,dark}=islandSceneArt[id];return {light,dark};}
