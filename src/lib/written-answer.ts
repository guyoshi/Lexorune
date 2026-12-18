// Central written-answer policy shared by lessons, worlds, revision, Studio and the
// server gates. Deterministic only: no AI, no network, no guessing.
// 1. Surface: case, spacing and non-essential punctuation never invalidate a response.
// 2. Diacritics are folded only when every word stays the same and no free-standing word
//    that also exists without the mark (el/él, tu/tú, mi/mí, si/sí, te/té, se/sé, de/dé,
//    me/mé, aun/aún) changes form. ñ and ç are never folded.
// 3. One authored typo is tolerated: a single substituted, inserted or removed letter in
//    a word of five letters or more (whole key of ten characters or more), or one reviewed
//    whole-expression pair (mother-tongue interference, contractions). A shortened word
//    ("thank yo", "thank", "Thank no") is never treated as a typo.
// 4. A spelling-layer match is correct WITH a note and the recommended authored form, so
//    orthography evidence is never reported as clean.
// 5. `other` holds authored answers of other items in the same slot. A known different
//    answer is a real error (`determined`); an unrelated paraphrase is not.

// Surface form. Mirrors the database normalisation of authored answer keys, which keeps
// accents and punctuation-free lowercase words, plus CJK punctuation used by learners.
export function writtenSurface(s:string){return s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").replace(/[,;:，；：](?=\p{L})/gu,"$& ").replace(/[.!?¡¿,;:…，。！？；：]/g,"").replace(/\s+/g," ").trim();}

const marks:Record<string,string>={"á":"a","à":"a","â":"a","ã":"a","ä":"a","é":"e","è":"e","ê":"e","ë":"e","í":"i","ì":"i","î":"i","ï":"i","ó":"o","ò":"o","ô":"o","õ":"o","ö":"o","ú":"u","ù":"u","û":"u","ü":"u"};
export function writtenFold(s:string){return s.replace(/[áàâãäéèêëíìîïóòôõöúùûü]/g,c=>marks[c]??c);}

// Meaning-bearing unaccented words that must stay different from their accented twins.
const protectedWords:Record<string,readonly string[]>={es:["el","tu","mi","si","te","se","de","me","aun"]};

// Reviewed whole-expression corrections. Accent-only rows are kept because the authored
// lists are reviewed content; the fold layer also covers them.
export const writtenPairs:Record<string,readonly (readonly [string,string])[]>={
 "en": [["helo","hello"],["helllo","hello"],["goodmorning","good morning"],["goodby","goodbye"],["thankyou","thank you"],["pleaes","please"],["excuseme","excuse me"],["myname is ana","my name is ana"],["whats your name","what's your name"],["im fine","i'm fine"],["im tired","i'm tired"],["im lost","i'm lost"],["i dont understand","i don't understand"],["i need watter","i need water"],["where is the staion","where is the station"],["thank you verymuch","thank you very much"]],
 "es": [["um","un"],["holá","hola"],["buenos dias","buenos días"],["adios","adiós"],["perdon","perdón"],["como te llamas","cómo te llamas"],["como se llama","cómo se llama"],["como se llama usted","cómo se llama usted"],["cual es tu nombre","cuál es tu nombre"],["como estas","cómo estás"],["como está","cómo está"],["cómo estas","cómo estás"],["como esta usted","cómo está usted"],["como esta","cómo está"],["mas despacio por favor","más despacio por favor"],["mas lento por favor","más lento por favor"],["habla mas despacio por favor","habla más despacio por favor"],["hable mas despacio por favor","hable más despacio por favor"],["que es esto","qué es esto"],["que significa eso","qué significa eso"],["que significa","qué significa"],["que quiere decir eso","qué quiere decir eso"],["me gustaria agua por favor","me gustaría agua por favor"],["querria agua por favor","querría agua por favor"],["donde esta la estacion","dónde está la estación"],["donde queda la estacion","dónde queda la estación"],["donde queda el agua","dónde queda el agua"],["muchisimas gracias","muchísimas gracias"],["me perdi","me perdí"],["que tal","qué tal"],["que estes bien","que estés bien"],["donde esta el mapa","dónde está el mapa"]]
};

export type WrittenMatch="exact"|"spelling";
export type WrittenGrade={result:"correct"|"incorrect"|"ungraded";match?:WrittenMatch;feedback_note?:"spelling";corrected_form?:string;determined?:boolean};
export type WrittenOptions={locale?:string;pairs?:readonly (readonly [string,string])[];other?:readonly string[];strict?:boolean};

const pairsFor=(language:string)=>writtenPairs[language]??[];
const tuple=([wrong,right]:readonly [string,string])=>{const a=writtenSurface(wrong).split(" "),b=writtenSurface(right).split(" ");return a.join(" ")===b.join(" ")?null:[a,b] as const;};

// One replaced word or one replaced token span; every other token must be identical.
function pairMatch(entered:string,expected:string,rules:readonly (readonly [readonly string[],readonly string[]])[]):boolean{
 if(entered===expected)return false;
 const a=entered.split(" "),b=expected.split(" "),seen=new Set<number>(),width=b.length+1;
 function visit(i:number,j:number):boolean{
  while(i<a.length&&j<b.length&&a[i]===b[j]){i++;j++;}
  if(i===a.length&&j===b.length)return true;
  if(i>=a.length||j>=b.length)return false;
  const key=i*width+j;if(seen.has(key))return false;seen.add(key);
  for(const [wrong,right] of rules)if(a.slice(i,i+wrong.length).join(" ")===wrong.join(" ")&&right.every((t,k)=>b[j+k]===t)&&visit(i+wrong.length,j+right.length))return true;
  return false;
 }
 return visit(0,0);
}

// Exactly one word differs, and that word differs by one letter (or two swapped).
function slip(a:string,b:string):boolean{
 if(a===b)return false;
 if(a.length===b.length){let diff=0,at=-1;for(let i=0;i<a.length;i++)if(a[i]!==b[i]){diff++;at=i;}if(diff===1)return true;return diff===2&&a[at]===b[at-1]&&a[at-1]===b[at];}
 if(a.length+1===b.length)return [...b].some((_,i)=>b.slice(0,i)+b.slice(i+1)===a);
 if(a.length===b.length+1)return [...a].some((_,i)=>a.slice(0,i)+a.slice(i+1)===b);
 return false;
}
function nearMiss(entered:string,expected:string):boolean{
 if(entered===expected||expected.length<10)return false;
 const a=entered.split(" "),b=expected.split(" ");
 if(a.length!==b.length)return false;
 const diffs=b.flatMap((t,i)=>a[i]===t?[]:[[a[i],t] as const]);
 if(diffs.length!==1)return false;
 const [x,t]=diffs[0];
 if(t.length<5)return false;
 // A cut ending or a missing word is not a typo.
 if(t.startsWith(x)&&x.length<t.length)return false;
 return slip(x,t);
}
// A diacritic-only difference that touches a protected word (el/él, si/sí, tu/tú...) on
// either side keeps that word's meaning, so folding is refused in both directions.
function accentSafe(entered:string,expected:string,language:string):boolean{
 const words=protectedWords[language];if(!words?.length)return true;
 const a=entered.split(" "),b=expected.split(" ");
 return !a.some((t,i)=>t!==b[i]&&(words.includes(t)||words.includes(b[i]??"")));
}

export function gradeWritten(answer:string,accepted:readonly string[],options:WrittenOptions={}):WrittenGrade{
 const entered=writtenSurface(answer);
 if(!entered)return {result:"incorrect",determined:true};
 const forms=accepted.filter(x=>typeof x==="string"&&x.trim()!==""),keys=forms.map(writtenSurface),language=(options.locale??"").slice(0,2),others=options.other??[];
 if(!keys.length)return {result:"ungraded"};
 const exact=keys.indexOf(entered);
 if(exact>=0)return {result:"correct",match:"exact",corrected_form:forms[exact]};
 // Explicit spelling rubrics (dictation, orthography work) opt out of the spelling layer.
 if(options.strict)return {result:"incorrect",determined:true};
 const rules=[...pairsFor(language),...(options.pairs??[])].map(tuple).filter((r):r is readonly [string[],string[]]=>r!==null);
 const folded=writtenFold(entered),sibling=others.map(o=>typeof o==="string"?writtenSurface(o):"").filter(Boolean);
 const foldMatch=keys.findIndex(k=>writtenFold(k)===folded&&accentSafe(entered,k,language));
 const found=[keys.findIndex(k=>pairMatch(entered,k,rules)),foldMatch,keys.findIndex(k=>nearMiss(entered,k))].filter(i=>i>=0);
 if(found.length){
  const pick=Math.min(...found);
  return {result:"correct",match:"spelling",feedback_note:"spelling",corrected_form:forms[pick]};
 }
 const blocked=keys.some(k=>writtenFold(k)===folded);
 const known=blocked||sibling.some(s=>s===entered&&!keys.includes(s));
 return {result:"incorrect",determined:known};
}
