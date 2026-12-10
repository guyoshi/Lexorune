// Editorial coordinates on the creator's 1671 × 941 paintings. No production authorization.
export type UpcomingWorld="forest"|"city"|"desert";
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
const desert:readonly Slot[]=[
 {id:"desert.directions",name:["Bússola dos Exploradores","Explorers' Compass"],xy:[15,84]},
 {id:"desert.transport",name:["Estação das Dunas","Dune Station"],xy:[24,61]},
 {id:"desert.reservation",name:["Hospedaria do Oásis","Oasis Inn"],xy:[44,82]},
 {id:"desert.rules",name:["Arco dos Avisos","Warning Arch"],xy:[52,57]},
 {id:"desert.messages",name:["Torre dos Recados","Message Tower"],xy:[66,42]},
 {id:"desert.emergency",name:["Posto de Assistência","Help Station"],xy:[86,65]},
 {id:"desert.connected",esId:"desert.spelling",name:["Círculo dos Ecos","Echo Circle"],esName:["Círculo dos Sons e Letras","Circle of Sounds and Letters"],xy:[32,29]},
 {id:"desert.a1check",name:["Portal Solar","Sun Gate"],xy:[87,19]}
];
export const upcomingWorlds={
 forest:{title:["Floresta da Rotina","Forest of Routines"] as Pair,src:"/worlds/03-forest/map/map.webp",size:[1672,941] as const,slots:forest,extras:[
 {id:"forest.extra.01",anchor:"forest.time",xy:[59,74],kind:"expression",name:["O relógio atrasado","The slow clock"],proposedAnchor:true},
 {id:"forest.extra.02",anchor:"forest.schedule",xy:[57,42],kind:"expression",name:["O dia corrido","The busy day"],proposedAnchor:true},
 {id:"forest.postcard.01",anchor:"forest.routine",xy:[12,49],kind:"postcard",name:["Postal: parques","Postcard: parks"]},
 {id:"forest.postcard.02",anchor:"forest.weather",xy:[96,45],kind:"postcard",name:["Postal: paisagens","Postcard: landscapes"]},
 {id:"forest.games",anchor:"forest.likes",xy:[25,43],kind:"games",name:["Pavilhão de jogos","Games pavilion"]}
 ] as readonly MapExtra[]},
 city:{title:["Cidade das Possibilidades","City of Possibilities"] as Pair,src:"/worlds/04-city/map/map.webp",size:[1671,941] as const,slots:city,extras:[
 {id:"city.extra.01",anchor:"city.quantity",xy:[50,72],kind:"expression",name:["A banca do mercado","The market stall"],proposedAnchor:true},
 {id:"city.extra.02",anchor:"city.menu",xy:[22,74],kind:"expression",name:["A taverna","The tavern"],proposedAnchor:true},
 {id:"city.postcard.01",anchor:"city.menu",xy:[31,76],kind:"postcard",name:["Postal: gastronomia","Postcard: food"]},
 {id:"city.postcard.02",anchor:"city.places",xy:[53,51],kind:"postcard",name:["Postal: transportes","Postcard: transport"]},
 {id:"city.cinema",anchor:"city.menu",xy:[41,88],kind:"cinema",name:["Cinema","Cinema"]}
 ] as readonly MapExtra[]},
 desert:{title:["Deserto dos Exploradores","Desert of Explorers"] as Pair,src:"/worlds/05-desert/map/map.webp",size:[1672,941] as const,slots:desert,extras:[
 {id:"desert.extra.01",anchor:"desert.directions",xy:[14,75],kind:"expression",name:["A placa misteriosa","The mysterious sign"],proposedAnchor:true},
 {id:"desert.extra.02",anchor:"desert.transport",xy:[77,18],kind:"expression",name:["A partida","The departure"],proposedAnchor:true},
 {id:"desert.postcard.01",anchor:"desert.transport",xy:[30,51],kind:"postcard",name:["Postal: caminhos e estações","Postcard: routes and stations"]},
 {id:"desert.postcard.02",anchor:"desert.reservation",xy:[50,79],kind:"postcard",name:["Postal: viagens e paisagens","Postcard: journeys and landscapes"]},
 {id:"desert.games",anchor:"desert.transport",xy:[11,53],kind:"games",name:["Abrigo de jogos","Games shelter"]}
 ] as readonly MapExtra[]}
} as const;
export function upcomingRoute(world:UpcomingWorld,locale:MapLocale){
 return upcomingWorlds[world].slots.map((p,i)=>({id:locale.startsWith("es")&&p.esId?p.esId:p.id,name:locale.startsWith("es")&&p.esName?p.esName:p.name,xy:p.xy,order:i+1}));
}
// Physical trails separate from prerequisite graph. The forest portal is a proposed
// transition (no line across the chasm). Lines are editorial preview overlays only.
export const upcomingTrails:Record<UpcomingWorld,readonly (readonly XY[])[]>={
 forest:[[[24,89],[39,86],[46,83],[55,80],[64,78],[68,70],[73,66],[82,61],[87,58],[94,61]],[[65,29],[69,32],[62,36],[50,41],[49,47],[42,51],[33,59],[24,60],[17,56],[17,52],[26,52]],[[49,40],[35,38],[31,34],[28,28]],[[28,28],[35,38],[49,40],[62,36],[65,29],[71,33],[80,34]]],
 city:[[[27,80],[34,81],[43,77],[55,78],[69,77],[82,75],[88,70],[89,65],[85,61],[80,59],[71,58],[61,58],[51,59],[42,58],[29,60],[20,59],[16,56]],[[16,56],[23,53],[25,44],[30,40],[38,39],[46,34],[55,35],[67,36],[77,34],[83,31],[86,30],[80,34],[72,31]]],
 // Follow the painted paths as a network, not straight prerequisite edges.
 desert:[
 [[15,84],[18,79],[20,73],[21,69],[19,65],[14,62],[10,59],[11,56],[17,58],[24,61]],
 [[15,84],[22,88],[30,88],[37,86],[44,82]],
 [[44,82],[52,86],[56,84],[58,79],[57,74],[60,70],[65,67],[70,66],[74,65],[86,65]],
 [[24,61],[30,60],[35,57],[37,53],[37,50],[41,48],[44,49],[48,55],[52,57]],
 // Single eastern fork, with a shared vertex on the road to assistance.
 [[52,57],[59,56],[63,53],[69,55],[72,59],[74,65]],
 [[63,53],[63,48],[68,45],[74,43],[78,40],[77,38],[71,40],[66,42]],
 [[37,50],[37,44],[32,41],[28,37],[30,34],[35,32],[32,29]],
 [[32,29],[39,29],[43,26],[46,23],[50,21],[55,20],[60,17],[65,15],[69,15],[74,17],[79,19],[83,20],[87,19]]
 ]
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

// Rounded geometry in the map's percentage coordinates. Preserve markers and
// shared intersections exactly; trim only intermediate corners without overshoot.
const pointKey=(p:XY)=>p.join(",");
export function roundedTrail(points:readonly XY[],pinned:ReadonlySet<string>=new Set(),aspect=1672/941){
 if(!points.length)return "";
 const fmt=(p:XY)=>p.map(n=>Number(n.toFixed(4))).join(" ");
 const distance=(a:XY,b:XY)=>Math.hypot((a[0]-b[0])*aspect,a[1]-b[1]);
 const toward=(a:XY,b:XY,amount:number):XY=>{const d=distance(a,b);const t=d?Math.min(.4,amount/d):0;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
 let d="M"+fmt(points[0]);
 for(let i=1;i<points.length-1;i++){
  const prev=points[i-1],p=points[i],next=points[i+1];
  if(pinned.has(pointKey(p))||distance(prev,p)<.01||distance(p,next)<.01){d+=" L"+fmt(p);continue;}
  const radius=Math.min(3.2,distance(prev,p)*.4,distance(p,next)*.4);
  d+=" L"+fmt(toward(p,prev,radius))+" Q"+fmt(p)+" "+fmt(toward(p,next,radius));
 }
 if(points.length>1)d+=" L"+fmt(points[points.length-1]);
 return d;
}
export function upcomingTrailPaths(world:UpcomingWorld){
 const trails=upcomingTrails[world],counts=new Map<string,number>(),pinned=new Set(upcomingWorlds[world].slots.map(p=>pointKey(p.xy)));
 for(const trail of trails)for(const p of new Set(trail.map(pointKey)))counts.set(p,(counts.get(p)??0)+1);
 for(const [key,n] of counts)if(n>1)pinned.add(key);
 const [w,h]=upcomingWorlds[world].size;
 return trails.map(trail=>roundedTrail(trail,pinned,w/h));
}
