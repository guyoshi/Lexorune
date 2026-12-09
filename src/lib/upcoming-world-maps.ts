// Editorial coordinates on the creator's 1671 × 941 paintings. No production authorization.
export type UpcomingWorld="forest"|"city";
export type MapLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
type XY=readonly [number,number];
type Pair=readonly [string,string];
type Slot={id:string;name:Pair;xy:XY;esId?:string;esName?:Pair};
export type MapExtra={id:string;anchor:string;xy:XY;kind:"expression"|"postcard"|"games"|"cinema";name:Pair;proposedAnchor?:boolean};
const forest:readonly Slot[]=[
 {id:"forest.routine",name:["Casas da Manhã","Morning Treehouses"],xy:[24,89]},
 {id:"forest.thirdperson",name:["Trilha dos Moradores","Residents' Trail"],xy:[39,86]},
 {id:"forest.time",name:["Relógio Solar","Sundial"],xy:[55,80]},
 {id:"forest.frequency",name:["Clareira dos Hábitos","Habit Clearing"],xy:[73,66]},
 {id:"forest.likes",name:["Pavilhão do Lago","Lakeside Pavilion"],xy:[26,52]},
 {id:"forest.now",name:["Ponte Suspensa","Suspension Bridge"],xy:[49,40]},
 {id:"forest.weather",name:["Observatório do Clima","Weather Observatory"],xy:[28,28]},
 {id:"forest.pronunciation",esId:"forest.reflexive",name:["Círculo dos Ecos","Echo Circle"],esName:["Círculo das Rotinas","Routine Circle"],xy:[65,29]},
 {id:"forest.schedule",name:["Árvore dos Compromissos","Appointment Tree"],xy:[80,34]}
];
const city:readonly Slot[]=[
 {id:"city.menu",name:["Café da Praça","Square Café"],xy:[27,80]},
 {id:"city.quantity",name:["Feira das Quantidades","Market Stalls"],xy:[43,77]},
 {id:"city.shopping",name:["Rua das Vitrines","Shopfront Lane"],xy:[69,77]},
 {id:"city.requests",name:["Quiosque de Serviços","Service Kiosk"],xy:[80,59]},
 {id:"city.places",name:["Praça do Elétrico","Tram Square"],xy:[42,58]},
 {id:"city.health",name:["Farmácia","Pharmacy"],xy:[16,56]},
 {id:"city.articles",esId:"city.clitics",name:["Mercado dos Pedidos","Order Market"],esName:["Mercado da Cortesia","Courtesy Market"],xy:[46,34]},
 {id:"city.quantitycontrast",esId:"city.genderquantity",name:["Galeria das Escolhas","Choice Gallery"],esName:["Galeria dos Produtos","Product Gallery"],xy:[86,30]},
 {id:"city.receipt",name:["Quadro dos Avisos","Noticeboard"],xy:[72,31]}
];
export const upcomingWorlds={
 forest:{title:["Floresta da Rotina","Forest of Routines"] as Pair,src:"/worlds/forest-map.webp",size:[1672,941] as const,slots:forest,extras:[
 {id:"forest.extra.01",anchor:"forest.time",xy:[59,74],kind:"expression",name:["O relógio atrasado","The slow clock"],proposedAnchor:true},
 {id:"forest.extra.02",anchor:"forest.schedule",xy:[57,42],kind:"expression",name:["O dia corrido","The busy day"],proposedAnchor:true},
 {id:"forest.postcard.01",anchor:"forest.routine",xy:[12,49],kind:"postcard",name:["Postal: parques","Postcard: parks"]},
 {id:"forest.postcard.02",anchor:"forest.weather",xy:[96,45],kind:"postcard",name:["Postal: paisagens","Postcard: landscapes"]},
 {id:"forest.games",anchor:"forest.likes",xy:[25,43],kind:"games",name:["Pavilhão de jogos","Games pavilion"]}
 ] as readonly MapExtra[]},
 city:{title:["Cidade das Possibilidades","City of Possibilities"] as Pair,src:"/worlds/city-map.webp",size:[1671,941] as const,slots:city,extras:[
 {id:"city.extra.01",anchor:"city.quantity",xy:[50,72],kind:"expression",name:["A banca do mercado","The market stall"],proposedAnchor:true},
 {id:"city.extra.02",anchor:"city.menu",xy:[22,74],kind:"expression",name:["A taverna","The tavern"],proposedAnchor:true},
 {id:"city.postcard.01",anchor:"city.menu",xy:[31,76],kind:"postcard",name:["Postal: gastronomia","Postcard: food"]},
 {id:"city.postcard.02",anchor:"city.places",xy:[53,51],kind:"postcard",name:["Postal: transportes","Postcard: transport"]},
 {id:"city.cinema",anchor:"city.menu",xy:[41,88],kind:"cinema",name:["Cinema","Cinema"]}
 ] as readonly MapExtra[]}
} as const;
export function upcomingRoute(world:UpcomingWorld,locale:MapLocale){
 return upcomingWorlds[world].slots.map((p,i)=>({id:locale.startsWith("es")&&p.esId?p.esId:p.id,name:locale.startsWith("es")&&p.esName?p.esName:p.name,xy:p.xy,order:i+1}));
}
// Physical trails separate from prerequisite graph. The forest portal is a proposed
// transition (no line across the chasm). Lines are editorial preview overlays only.
export const upcomingTrails:Record<UpcomingWorld,readonly (readonly XY[])[]>={
 forest:[[[24,89],[39,86],[46,83],[55,80],[64,78],[68,70],[73,66],[82,61],[87,58],[94,61]],[[65,29],[69,32],[62,36],[50,41],[49,47],[42,51],[33,59],[24,60],[17,56],[17,52],[26,52]],[[49,40],[35,38],[31,34],[28,28]],[[28,28],[35,38],[49,40],[62,36],[65,29],[71,33],[80,34]]],
 city:[[[27,80],[34,81],[43,77],[55,78],[69,77],[82,75],[88,70],[89,65],[85,61],[80,59],[71,58],[61,58],[51,59],[42,58],[29,60],[20,59],[16,56]],[[16,56],[23,53],[25,44],[30,40],[38,39],[46,34],[55,35],[67,36],[77,34],[83,31],[86,30],[80,34],[72,31]]]
};
export const forestPortal={from:[94,61] as XY,to:[65,29] as XY,status:"proposal-not-approved"} as const;

// Editorial focus only; never writes learner progression or unlocks.
const previewKey=(world:UpcomingWorld,locale:MapLocale)=>"lexorune:studio-map-focus:"+world+":"+locale;
export function readPreviewFocus(world:UpcomingWorld,locale:MapLocale,store?:Pick<Storage,"getItem">){
 try{const id=(store??localStorage).getItem(previewKey(world,locale));return Math.max(0,upcomingRoute(world,locale).findIndex(p=>p.id===id));}catch{return 0;}
}
export function savePreviewFocus(world:UpcomingWorld,locale:MapLocale,index:number,store?:Pick<Storage,"setItem">){
 const phase=upcomingRoute(world,locale)[index];if(!phase)return;try{(store??localStorage).setItem(previewKey(world,locale),phase.id);}catch{/* Optional device-local Studio preference. */}
}
export function previewPortalCrossing(world:UpcomingWorld,from:number,to:number){return world==="forest"&&((from===3&&to===4)||(from===4&&to===3));}
