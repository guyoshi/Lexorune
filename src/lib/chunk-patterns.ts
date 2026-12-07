// Explicit patterns illustrated by already authored chunks. Not new graded content.
const families=[
 {ids:["my-name"],en:"My name is + [name]",es:"Me llamo + [nombre]"},
 {ids:["fine","tired","lost"],en:"I'm + [state]",es:"Estoy + [estado]"},
 {ids:["not-well"],en:"I'm not + [state]",es:"No estoy + [estado]"},
 {ids:["water","map","ticket"],en:"It's + [thing]",es:"Es + [cosa]"},
 {ids:["have-map"],en:"I have + [thing]",es:"Tengo + [cosa]"},
 {ids:["have-water"],en:"Do you have + [thing]?",es:"¿Tienes + [cosa]?"},
 {ids:["need-water","need-help"],en:"I need + [thing]",es:"Necesito + [cosa]"},
 {ids:["like-water"],en:"I'd like + [thing], please",es:"Quisiera + [cosa], por favor"},
 {ids:["want-map"],en:"I want + [thing]",es:"Quiero + [cosa]"},
 {ids:["need-help-question"],en:"Do you need + [thing]?",es:"¿Necesitas + [cosa]?"},
 {ids:["where-station","where-water"],en:"Where is + [thing/place]?",es:"¿Dónde está + [cosa/lugar]?"}
] as const;
export function chunkPattern(id:string,locale:string){const family=families.find(x=>(x.ids as readonly string[]).includes(id));return family?(locale.startsWith("es")?family.es:family.en):undefined;}

// Teaching examples: explicitly present changing slots, without recording mastery or adding server questions.
type PatternFamily={ids:string[];en:string;es:string;slots:string[][];end:string;esEnd?:string;pt:string;ptEnd?:string};
const examples:PatternFamily[]=[
 {
  "ids": [
   "my-name"
  ],
  "en": "My name is ",
  "es": "Me llamo ",
  "slots": [
   [
    "Ana",
    "Ana",
    "Ana"
   ],
   [
    "Leo",
    "Leo",
    "Leo"
   ],
   [
    "Eva",
    "Eva",
    "Eva"
   ]
  ],
  "end": ".",
  "pt": "Meu nome é "
 },
 {
  "ids": [
   "fine",
   "tired",
   "lost"
  ],
  "en": "I'm ",
  "es": "Estoy ",
  "slots": [
   [
    "fine",
    "bien",
    "bem"
   ],
   [
    "tired",
    "cansado/a",
    "cansado/a"
   ]
  ],
  "end": ".",
  "pt": "Estou "
 },
 {
  "ids": [
   "not-well"
  ],
  "en": "I'm not ",
  "es": "No estoy ",
  "slots": [
   [
    "well",
    "bien",
    "bem"
   ],
   [
    "tired",
    "cansado/a",
    "cansado/a"
   ]
  ],
  "end": ".",
  "pt": "Não estou "
 },
 {
  "ids": [
   "water",
   "map",
   "ticket"
  ],
  "en": "It's ",
  "es": "Es ",
  "slots": [
   [
    "water",
    "agua",
    "água"
   ],
   [
    "a map",
    "un mapa",
    "um mapa"
   ],
   [
    "a ticket",
    "un billete",
    "uma passagem"
   ]
  ],
  "end": ".",
  "pt": "É "
 },
 {
  "ids": [
   "have-map"
  ],
  "en": "I have ",
  "es": "Tengo ",
  "slots": [
   [
    "a map",
    "un mapa",
    "um mapa"
   ],
   [
    "water",
    "agua",
    "água"
   ],
   [
    "a ticket",
    "un billete",
    "uma passagem"
   ]
  ],
  "end": ".",
  "pt": "Tenho "
 },
 {
  "ids": [
   "have-water"
  ],
  "en": "Do you have ",
  "es": "¿Tienes ",
  "slots": [
   [
    "water",
    "agua",
    "água"
   ],
   [
    "a map",
    "un mapa",
    "um mapa"
   ],
   [
    "a ticket",
    "un billete",
    "uma passagem"
   ]
  ],
  "end": "?",
  "pt": "Você tem "
 },
 {
  "ids": [
   "need-water",
   "need-help"
  ],
  "en": "I need ",
  "es": "Necesito ",
  "slots": [
   [
    "water",
    "agua",
    "água"
   ],
   [
    "a map",
    "un mapa",
    "um mapa"
   ],
   [
    "help",
    "ayuda",
    "ajuda"
   ]
  ],
  "end": ".",
  "pt": "Preciso de "
 },
 {
  "ids": [
   "like-water"
  ],
  "en": "I'd like ",
  "es": "Quisiera ",
  "slots": [
   [
    "water",
    "agua",
    "água"
   ],
   [
    "a map",
    "un mapa",
    "um mapa"
   ]
  ],
  "end": ", please.",
  "esEnd": ", por favor.",
  "pt": "Gostaria de ",
  "ptEnd": ", por favor."
 },
 {
  "ids": [
   "want-map"
  ],
  "en": "I want ",
  "es": "Quiero ",
  "slots": [
   [
    "a map",
    "un mapa",
    "um mapa"
   ],
   [
    "water",
    "agua",
    "água"
   ]
  ],
  "end": ".",
  "pt": "Quero "
 },
 {
  "ids": [
   "need-help-question"
  ],
  "en": "Do you need ",
  "es": "¿Necesitas ",
  "slots": [
   [
    "help",
    "ayuda",
    "ajuda"
   ],
   [
    "water",
    "agua",
    "água"
   ]
  ],
  "end": "?",
  "pt": "Você precisa de "
 },
 {
  "ids": [
   "where-station",
   "where-water"
  ],
  "en": "Where is ",
  "es": "¿Dónde está ",
  "slots": [
   [
    "the station",
    "la estación",
    "a estação"
   ],
   [
    "the water",
    "el agua",
    "a água"
   ],
   [
    "the map",
    "el mapa",
    "o mapa"
   ]
  ],
  "end": "?",
  "pt": "Onde está "
 }
];
export function chunkExamples(id:string,locale:string,ui:string){
 const f=examples.find(x=>x.ids.includes(id));if(!f)return [];
 const es=locale.startsWith("es"),english=ui==="en-GB";
 return f.slots.map(([en,spanish,pt])=>({fixed:es?f.es:f.en,variable:es?(locale==="es-MX"?spanish.replace("un billete","un boleto"):spanish):en,suffix:es?f.esEnd??f.end:f.end,gloss:english?f.en+en+f.end:f.pt+pt+(f.ptEnd??(f.end.endsWith("?")?"?":"."))}));
}
