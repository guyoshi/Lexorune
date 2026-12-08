// Explicit full-expression orthographic pairs derived from the core server's approved list.
// No edit distance, global deaccenting, missing negation, or si/sí equivalence.
const pairs:Record<string,string[][]>={
  "en": [
    [
      "helo",
      "hello"
    ],
    [
      "helllo",
      "hello"
    ],
    [
      "goodmorning",
      "good morning"
    ],
    [
      "goodby",
      "goodbye"
    ],
    [
      "thankyou",
      "thank you"
    ],
    ["thank yo","thank you"],
    [
      "pleaes",
      "please"
    ],
    [
      "excuseme",
      "excuse me"
    ],
    [
      "myname is ana",
      "my name is ana"
    ],
    [
      "whats your name",
      "what's your name"
    ],
    [
      "im fine",
      "i'm fine"
    ],
    [
      "im tired",
      "i'm tired"
    ],
    [
      "im lost",
      "i'm lost"
    ],
    [
      "i dont understand",
      "i don't understand"
    ],
    [
      "i need watter",
      "i need water"
    ],
    [
      "where is the staion",
      "where is the station"
    ],
    [
      "thank you verymuch",
      "thank you very much"
    ]
  ],
  "es": [
    [
      "holá",
      "hola"
    ],
    [
      "buenos dias",
      "buenos días"
    ],
    [
      "adios",
      "adiós"
    ],
    [
      "perdon",
      "perdón"
    ],
    [
      "como te llamas",
      "cómo te llamas"
    ],
    [
      "como se llama",
      "cómo se llama"
    ],
    [
      "como se llama usted",
      "cómo se llama usted"
    ],
    [
      "cual es tu nombre",
      "cuál es tu nombre"
    ],
    [
      "como estas",
      "cómo estás"
    ],
    [
      "como está",
      "cómo está"
    ],
    [
      "cómo estas",
      "cómo estás"
    ],
    [
      "como esta usted",
      "cómo está usted"
    ],
    [
      "como esta",
      "cómo está"
    ],
    [
      "como estás",
      "cómo estás"
    ],
    [
      "mas despacio por favor",
      "más despacio por favor"
    ],
    [
      "mas lento por favor",
      "más lento por favor"
    ],
    [
      "habla mas despacio por favor",
      "habla más despacio por favor"
    ],
    [
      "hable mas despacio por favor",
      "hable más despacio por favor"
    ],
    [
      "que es esto",
      "qué es esto"
    ],
    [
      "que significa eso",
      "qué significa eso"
    ],
    [
      "que significa",
      "qué significa"
    ],
    [
      "que quiere decir eso",
      "qué quiere decir eso"
    ],
    [
      "me gustaria agua por favor",
      "me gustaría agua por favor"
    ],
    [
      "querria agua por favor",
      "querría agua por favor"
    ],
    [
      "donde esta la estacion",
      "dónde está la estación"
    ],
    [
      "dónde está la estacion",
      "dónde está la estación"
    ],
    [
      "donde está la estación",
      "dónde está la estación"
    ],
    [
      "dónde esta la estación",
      "dónde está la estación"
    ],
    [
      "donde esta el agua",
      "dónde está el agua"
    ],
    [
      "dónde esta el agua",
      "dónde está el agua"
    ],
    [
      "donde está el agua",
      "dónde está el agua"
    ],
    [
      "donde queda la estacion",
      "dónde queda la estación"
    ],
    [
      "donde queda el agua",
      "dónde queda el agua"
    ],
    [
      "muchisimas gracias",
      "muchísimas gracias"
    ],
    [
      "me perdi",
      "me perdí"
    ],
    [
      "que tal",
      "qué tal"
    ],
    [
      "que estes bien",
      "que estés bien"
    ],
    [
      "que estés bien",
      "que estés bien"
    ],
    [
      "que estes bien",
      "que estés bien"
    ],
    [
      "donde esta el mapa",
      "dónde está el mapa"
    ],
    [
      "dónde esta el mapa",
      "dónde está el mapa"
    ],
    [
      "donde está el mapa",
      "dónde está el mapa"
    ]
  ]
};
export const normalizeWriting=(s:string)=>s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?¡¿,;:]/g,"").replace(/\s+/g," ").trim();
export function writingFeedback(answer:string,expected:readonly string[],locale:string):"correct"|"note"|"incorrect"{
 const entered=normalizeWriting(answer),valid=new Set(expected.map(normalizeWriting));
 if(!entered||entered==="__unknown__")return "incorrect";
 if(valid.has(entered))return "correct";
 const approved=(pairs[locale.slice(0,2)]??[]).filter(([wrong,right])=>wrong!==right).map(([wrong,right])=>[wrong.split(" "),right.split(" ")] as const);
 // In compound responses the same explicitly approved whole-expression corrections may
 // appear as complete token spans; every other token must be identical.
 function matches(expected:string){const a=entered.split(" "),b=expected.split(" "),seen=new Set<string>();
  function visit(i:number,j:number):boolean{if(i===a.length&&j===b.length)return true;if(i>=a.length||j>=b.length)return false;const key=i+":"+j;if(seen.has(key))return false;seen.add(key);if(a[i]===b[j]&&visit(i+1,j+1))return true;for(const [wrong,right] of approved)if(wrong.every((w,k)=>a[i+k]===w)&&right.every((w,k)=>b[j+k]===w)&&visit(i+wrong.length,j+right.length))return true;return false;}
  return visit(0,0);
 }
 return [...valid].some(matches)?"note":"incorrect";
}
