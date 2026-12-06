// World metadata from universal blueprint; first journey ends at B2.
// Visibility is a presentation rule, not authorization.
export type AccessState="preparing"|"locked"|"available"|"approved";
export type AccessMap=Readonly<Record<string,AccessState>>;
export type MapPhase={id:string;order:number;prerequisites:readonly string[]};
export const worldRegistry=[
  {
    "id": "island",
    "chapter": "pre-a1",
    "title": "Arquipélago das Primeiras Palavras"
  },
  {
    "id": "village",
    "chapter": "a1",
    "title": "Vila das Conexões"
  },
  {
    "id": "forest",
    "chapter": "a1",
    "title": "Floresta da Rotina"
  },
  {
    "id": "city",
    "chapter": "a1",
    "title": "Cidade das Possibilidades"
  },
  {
    "id": "desert",
    "chapter": "a1",
    "title": "Deserto dos Exploradores"
  },
  {
    "id": "mountains",
    "chapter": "a2",
    "title": "Montanhas do Tempo"
  },
  {
    "id": "future",
    "chapter": "a2",
    "title": "Portal do Amanhã"
  },
  {
    "id": "ocean",
    "chapter": "a2",
    "title": "Oceano das Conversas"
  },
  {
    "id": "kingdom",
    "chapter": "a2",
    "title": "Reino da Independência"
  },
  {
    "id": "crossroads",
    "chapter": "b1",
    "title": "Vale dos Caminhos"
  },
  {
    "id": "ruins",
    "chapter": "b1",
    "title": "Ruínas das Memórias"
  },
  {
    "id": "harbour",
    "chapter": "b1",
    "title": "Porto dos Encontros"
  },
  {
    "id": "workshop",
    "chapter": "b2",
    "title": "Cidade das Invenções"
  },
  {
    "id": "debate",
    "chapter": "b2",
    "title": "Ilhas do Debate"
  },
  {
    "id": "observatory",
    "chapter": "b2",
    "title": "Observatório das Ideias"
  },
  {
    "id": "library",
    "chapter": "c1",
    "title": "Biblioteca dos Ecos"
  },
  {
    "id": "diplomacy",
    "chapter": "c1",
    "title": "Cidadela dos Acordos"
  },
  {
    "id": "atelier",
    "chapter": "c1",
    "title": "Ateliê das Vozes"
  },
  {
    "id": "labyrinth",
    "chapter": "c2",
    "title": "Labirinto dos Sentidos"
  },
  {
    "id": "constellations",
    "chapter": "c2",
    "title": "Mar das Constelações"
  },
  {
    "id": "horizon",
    "chapter": "c2",
    "title": "Horizonte Infinito"
  }
] as const;
export const firstJourney=worldRegistry.filter(w=>w.chapter!=="c1"&&w.chapter!=="c2");
export function parsePhaseAccess(value:unknown,ids:readonly string[]):AccessMap|null{
 if(!Array.isArray(value)||value.length!==ids.length)return null;
 const out:Record<string,AccessState>=Object.create(null);
 for(const row of value){
  if(!row||typeof row!=="object"||!ids.includes(row.phase_id)||Object.hasOwn(out,row.phase_id)||!["preparing","locked","available","approved"].includes(row.state))return null;
  out[row.phase_id]=row.state;
 }
 return out;
}
export function localWindow<T extends MapPhase>(phases:readonly T[],access:AccessMap|null,focusId?:string){
 const approved=phases.filter(p=>access?.[p.id]==="approved");
 const available=phases.filter(p=>access?.[p.id]==="available");
 const current=phases.find(p=>p.id===focusId&&(access?.[p.id]==="approved"||access?.[p.id]==="available"))??available[0]??approved.at(-1)??phases[0];
 if(!current)return {current:undefined,previous:[],next:[]};
 const previous=approved.filter(p=>p.id!==current.id&&p.order<current.order).slice(-1);
 // Immediate successors only, including alternative branches. No later spoilers.
 const next=phases.filter(p=>p.prerequisites.includes(current.id)&&p.id!==current.id&&access?.[p.id]!=="approved"&&p.prerequisites.every(id=>id===current.id||access?.[id]==="approved"));
 return {current,previous,next};
}
export function canOpenPractice(id:string,access:AccessMap|null){
 // Only the authored first mission is wired to Practice. Do not route a different phase to it.
 return id==="island.greet"&&(access?.[id]==="available"||access?.[id]==="approved");
}
