// Compact, original authoring aids. Only show after the associated chunk has been introduced.
type Pair=readonly [string,string];
type Shortcut={id:string;chunks:readonly string[];form:string;hear:string;audio:string;tip:Pair;language:"en"|"es";kind:"connected"|"pattern"};
export const shortcuts:readonly Shortcut[]=[
 {id:"en-how",chunks:["how"],form:"How are you?",hear:"How‿are‿you?",audio:"How are you?",tip:["Ouça como are perde força. Não precisa falar depressa.","Listen for the weak are. There is no need to rush."],language:"en",kind:"connected"},
 {id:"en-can",chunks:["repeat","can-help"],form:"Can you",hear:"Can‿you",audio:"Can you repeat that, please?",tip:["Can pode soar /kən/ quando não recebe ênfase.","Can may sound /kən/ when unstressed."],language:"en",kind:"connected"},
 {id:"en-like",chunks:["like-water"],form:"I'd like",hear:"I'd‿like",audio:"I'd like water, please.",tip:["I'd like é um bloco de pedido educado.","I'd like is a polite request chunk."],language:"en",kind:"pattern"},
 {id:"en-what",chunks:["your-name","what-this"],form:"What's",hear:"What’s",audio:"What's your name?",tip:["What is pode virar what's.","What is can become what's."],language:"en",kind:"connected"},
 {id:"en-need",chunks:["need-water","need-help"],form:"I need …",hear:"I need …",audio:"I need water.",tip:["Troque o final pelo que precisa.","Swap the ending for what you need."],language:"en",kind:"pattern"},
 {id:"es-water",chunks:["need-water"],form:"Necesito agua",hear:"Necesito‿agua",audio:"Necesito agua.",tip:["Ouça as vogais na junção, sem uma pausa obrigatória.","Listen to the vowels across the boundary, without a required pause."],language:"es",kind:"connected"},
 {id:"es-location",chunks:["where-station","where-water"],form:"¿Dónde está…?",hear:"Dónde‿está",audio:"¿Dónde está la estación?",tip:["As vogais podem se ligar na fala. Troque o lugar.","Vowels may link in speech. Swap the place."],language:"es",kind:"pattern"},
 {id:"es-understand",chunks:["understand"],form:"No entiendo",hear:"No‿entiendo",audio:"No entiendo.",tip:["Ouça as palavras juntas; no vem antes do verbo.","Hear the words together; no precedes the verb."],language:"es",kind:"connected"},
 {id:"es-name",chunks:["my-name"],form:"Me llamo …",hear:"Me llamo …",audio:"Me llamo Ana.",tip:["Troque apenas o nome.","Swap just the name."],language:"es",kind:"pattern"}
];
export function shortcutsFor(locale:string,known:ReadonlySet<string>){const language=locale.startsWith("en-")?"en":locale.startsWith("es-")?"es":null;return shortcuts.filter(s=>s.language===language&&s.chunks.some(c=>known.has(c)||known.has("island-ref-"+c)));}
export function shortcutsForChunk(locale:string,id:string){return shortcutsFor(locale,new Set([id]));}

// An interactive illustration already teaches the substitution; independent listening tips remain.
export function lessonShortcutsForChunk(locale:string,id:string,hasInteractiveExamples:boolean){return shortcutsForChunk(locale,id).filter(t=>!hasInteractiveExamples||t.kind!=="pattern");}
