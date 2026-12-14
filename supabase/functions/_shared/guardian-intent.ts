// Versioned, closed-domain Pre-A1 rubric. No pronunciation score or approval authority.
// Exact *sentence patterns*, never keyword substring matching or a general LLM judge.
export const guardianIntentRevision="island-pre-a1-intent-v1";
export const guardianOralOrdinals=[0,2,3,7,9] as const;
export type IntentVerdict="correct"|"incorrect"|"uncertain";
export type GuardianLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
type Intent="greet"|"name"|"confirm-name"|"origin"|"repair"|"water"|"map"|"coffee"|"card"|"lost"|"doctor"|"ambulance"|"police";
const forms:readonly (readonly Intent[])[]=[
 ["greet","name","repair","water","lost"],
 ["greet","confirm-name","repair","map","doctor"],
 ["greet","origin","repair","coffee","ambulance"],
 ["greet","confirm-name","repair","card","police"]
];
export function oralIntent(form:unknown,ordinal:unknown):Intent|null{
 if(typeof form!=="number"||!Number.isInteger(form)||form<0||form>=forms.length)return null;
 const i=guardianOralOrdinals.findIndex(n=>n===ordinal);return i<0?null:forms[form][i];
}
export function normalizeIntent(raw:unknown):string|null{
 if(typeof raw!=="string"||raw.length>240||/[<>\u0000-\u001f]/u.test(raw))return null;
 const s=raw.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}'\s]/gu," ").replace(/\s+/gu," ").trim();
 return s&&s.split(" ").length<=24?s:null;
}
type Bank=Record<Intent,RegExp>;
// Anchored full utterances: explicit alternative requests, short answers and a few
// predictable beginner omissions. Negated, quoted, conditional and mixed-intent
// utterances do NOT pass because a target word happens to occur in them.
const en:Bank={
 greet:/^(?:(?:hello|hi|hey)(?: there)?|good morning|good afternoon)(?: (?:sir|ma'am|there))?$/,
 name:/^(?:ana|anna|(?:my name is|my name's|i am|i'm|im|i) (?:ana|anna)|(?:my name is|my name's) [a-z'-]{2,20}(?: [a-z'-]{2,20})?)$/,
 "confirm-name":/^(?:yes(?: (?:i am|i'm|im)(?: (?:ana|anna))?| (?:ana|anna))?|(?:i am|i'm|im|my name is) (?:ana|anna)|(?:ana|anna))$/,
 origin:/^(?:brazil|from brazil|(?:i am|i'm|im|i come|i) from brazil)$/,
 repair:/^(?:(?:i )?(?:don't|dont|do not|didn't|didnt|did not) (?:understand|hear)(?: (?:that|you|it))?|(?:could|can|would) you (?:please )?(?:repeat|say)(?: (?:that|it))?(?: again)?|(?:repeat|say that)(?: (?:that|it))?(?: again)?|(?:speak|say it|talk) (?:more )?slowly|more slowly|slowly|again|(?:what does (?:that|this|it) mean|what do you mean|what's the meaning|what is the meaning))$/,
 water:/^(?:(?:i (?:need|want|would like)|i'd like|id like|(?:can|could|may) i (?:please )?(?:have|get)|give me|need|want) )?(?:(?:some|a glass of|a bottle of|the) )?water$/,
 map:/^(?:(?:i (?:need|want|would like)|i'd like|id like|(?:can|could|may) i (?:please )?(?:have|get)|give me|need|want) )?(?:a |the )?map$/,
 coffee:/^(?:(?:i|we) (?:need|want|would like) |i'd like |we'd like |id like |wed like |(?:can|could|may) (?:i|we) (?:please )?(?:have|get) |give (?:me|us) )?(?:two|2) (?:coffees|cups of coffee|coffee)$/,
 card:/^(?:card|(?:by|with) card|(?:i (?:have|only have)|i've got|i have got) (?:only )?(?:a |my )?card|(?:can|could|may) i (?:please )?pay (?:by|with) (?:a )?card|do you (?:take|accept) cards?|i (?:can|will|want to) pay (?:by|with) card|pay (?:by|with) card)$/,
 lost:/^(?:(?:i am|i'm|im|i) lost|lost|(?:i )?(?:need|want) help|help(?: me)?|(?:can|could) you help(?: me)?)$/,
 doctor:/^(?:(?:i (?:need|want|would like)|i'd like|id like|need|want|(?:can|could) you (?:please )?(?:call|get)|call|get) )?(?:a |the )?doctor$/,
 ambulance:/^(?:(?:i|we) (?:need|want) |(?:can|could) you (?:please )?call |call |need )?(?:an |the )?ambulance$/,
 police:/^(?:(?:i|we) (?:need|want) |(?:can|could) you (?:please )?call |call |need )?(?:the )?police$/
};
const es:Bank={
 greet:/^(?:hola|buen dia|buenos dias|buenas tardes|buenas)$/,
 name:/^(?:ana|(?:me llamo|soy|mi nombre es) ana|(?:me llamo|mi nombre es) [a-z'-]{2,20}(?: [a-z'-]{2,20})?)$/,
 "confirm-name":/^(?:si(?: (?:soy|me llamo) ana| soy yo| ana)?|(?:soy|me llamo|mi nombre es) ana|ana)$/,
 origin:/^(?:brasil|de brasil|(?:soy|vengo) de brasil)$/,
 repair:/^(?:no (?:entiendo|entendi|escuche|oigo)(?: (?:eso|lo))?|(?:puedes|puede|podrias|podria) (?:repetir|repetirlo|decirlo)(?: otra vez)?|(?:repite|repita|repetir|repetirlo)(?: otra vez)?|(?:(?:puedes|puede|podrias|podria) hablar|habla|hable) (?:mas )?despacio|mas despacio|despacio|otra vez|que significa(?: (?:esto|eso|aquello))?|que quiere decir(?: (?:esto|eso))?)$/,
 water:/^(?:(?:yo )?(?:necesito|quiero|quisiera|querria|me gustaria|dame|deme|me da|me das|me puedes dar|me puede dar|me podria dar|podria darme|puedo tomar|puedo tener) )?(?:(?:un vaso de|una botella de|un poco de|el) )?agua$/,
 map:/^(?:(?:yo )?(?:necesito|quiero|quisiera|me gustaria|dame|deme|me da|me das|me puedes dar|me puede dar|me podria dar|podria darme) )?(?:un |el )?mapa$/,
 coffee:/^(?:(?:yo )?(?:necesito|quiero|quisiera|queremos|necesitamos|me gustaria|nos gustaria|dame|deme|me da|nos da) )?(?:dos|2) (?:cafes|tazas de cafe|cafe)$/,
 card:/^(?:tarjeta|con tarjeta|(?:solo tengo|tengo solo|tengo) (?:una |la )?tarjeta|(?:puedo|podria|quiero|voy a|se puede) pagar con tarjeta|acepta(?:n)? tarjetas?|pagar con tarjeta)$/,
 lost:/^(?:(?:estoy|soy) perdid[oa]|me (?:he perdido|perdi)|perdid[oa]|necesito ayuda|ayuda(?:me)?|(?:puedes|puede) ayudarme|me (?:puedes|puede) ayudar)$/,
 doctor:/^(?:(?:yo )?(?:necesito|quiero|quisiera|llama|llame|puedes llamar a|puede llamar a) )?(?:un |una |el |la )?(?:medic[oa]|doctor[a]?)$/,
 ambulance:/^(?:(?:necesito|necesitamos|quiero|llama|llame|puedes llamar a|puede llamar a) )?(?:una |la )?ambulancia$/,
 police:/^(?:(?:necesito|necesitamos|quiero|llama a|llame a|puedes llamar a|puede llamar a) )?(?:la )?policia$/
};
function core(s:string,locale:GuardianLocale){
 // Strip only conventional politeness markers, not arbitrary words or negation.
 return locale.startsWith("es")?s.replace(/^(?:por favor |perdon |disculpe |disculpa )/,"").replace(/ (?:por favor|gracias)$/,""):s.replace(/^(?:please |sorry |excuse me )/,"").replace(/ (?:please|thank you|thanks)$/,"");
}
export function gradeGuardianIntent(form:unknown,ordinal:unknown,locale:unknown,raw:unknown):IntentVerdict{
 const intent=oralIntent(form,ordinal),s=normalizeIntent(raw);
 if(!intent||!s||!["en-GB","en-US","es-ES","es-MX"].includes(String(locale)))return "uncertain";
 const variant=locale as GuardianLocale,bank=variant.startsWith("es")?es:en;
 const utterance=core(s,variant)||s;
 if(intent==="greet"&&((Number(form)%2===0&&/^(?:good afternoon|buenas tardes)(?: (?:sir|ma\x27am|there))?$/.test(utterance))||(Number(form)%2===1&&/^(?:good morning|buenos dias|buen dia)(?: (?:sir|ma\x27am|there))?$/.test(utterance))))return "incorrect";
 if(bank[intent].test(utterance))return "correct";
 // A different known communicative act is a clear mismatch, not a transcription failure.
 if(Object.entries(bank).some(([key,pattern])=>key!==intent&&pattern.test(utterance)))return "incorrect";
 // Explicit negative answers to affirmative tasks, when the utterance is otherwise simple.
 if(intent!=="repair"&&(/^(?:no|no thanks|no thank you|no gracias)$/.test(s)||/^(?:i (?:do not|don't|dont|did not|didn't|didnt) (?:need|want|have)|(?:i am|i'm|im) not|no (?:necesito|quiero|soy|estoy|tengo)) [\p{L} ]+$/u.test(s)))return "incorrect";
 // Unknown paraphrase, ambiguous or contradictory transcript: retry/manual review,
 // not automatic failure or approval. No fuzzy guessing of the intended word.
 return "uncertain";
}
