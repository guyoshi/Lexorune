import {earlyPhases,studyActivities,studyCommand,target,readingText,readingQuestion} from "../../../src/lib/early-island.ts";
import {commandWords} from "../../../src/lib/study-session.ts";
import {audioLocales,canonicalAudioText,courseAudioKey,sha256} from "../../../src/lib/audio-key.ts";
export async function catalogue(){
 const rows: {locale:string;text:string;key:string;bytes:number}[]=[];
 for(const locale of audioLocales){
  const texts=new Set<string>();const add=(text:string)=>{const t=canonicalAudioText(text);if(t)texts.add(t);};
  for(const p of earlyPhases){
   for(const chunk of p.chunks)add(target(chunk,locale));
   for(const mode of ["practice","transfer","retention"] as const)for(const a of studyActivities(p,mode)){
    add(target(a.chunk,locale));for(const c of a.options)add(target(c,locale));
    add(readingText(a,locale));add(readingQuestion(a,locale));
    add(studyCommand(a.kind,locale));if(a.kind==="listen")add(studyCommand(a.kind,locale,true));
   }
  }
  for(const forms of Object.values(commandWords))for(const text of forms[locale.startsWith("es")?"es":"en"])add(text);
  for(const text of [...texts].sort())rows.push({locale,text,key:await courseAudioKey(locale,text),bytes:new TextEncoder().encode(text).length});
 }
 return {rows,digest:await sha256(JSON.stringify(rows.map(r=>r.key)))};
}
