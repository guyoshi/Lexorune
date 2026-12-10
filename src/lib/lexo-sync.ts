import type {JourneyScope} from "./daily-journey";
import {transactSyncDocument,writeSyncDocument} from "./journey-sync";
import {readLineState,saveLineState,readImportedLines,saveImportedLines,parseLineState,validImportedLine,selectLine,mergeImportedLines,recentLineVisits} from "./lexo-lines";
import type {LexoContext,LexoLine} from "./lexo-lines";
const scopeOf=(a:JourneyScope)=>a.id+":"+a.target_locale;
const kindOf=(locale:string)=>"lexo:"+locale;
function imported(raw:unknown){return Array.isArray(raw)?raw.filter(validImportedLine).slice(0,60):[];}
export async function synchroniseGreeting(a:JourneyScope,ctx:LexoContext,now:Date,shareInterest:boolean,owner=false){
 const scope=scopeOf(a),kind=kindOf(ctx.locale);
 for(let i=0;i<2;i++){
  const result=await transactSyncDocument(a,kind,async doc=>{
   const remote=doc?parseLineState(doc.payload.state):null,local=readLineState(scope,ctx.locale),fallback=readLineState(scope+":fallback",ctx.locale);const newest=remote&&local?(remote.slot.slice(0,10)>=local.slot.slice(0,10)?remote:local):remote??local;const state=newest||fallback?{...(newest??{slot:"",id:"",recent:[]}),visits:recentLineVisits(now,[...(remote?.visits??[]),...(local?.visits??[]),...(fallback?.visits??[])]),recent:[...new Set([...(remote?.recent??[]),...(local?.recent??[]),...(fallback?.recent??[])])].slice(-30),recentText:[...new Set([...(remote?.recentText??[]),...(local?.recentText??[]),...(fallback?.recentText??[])])].slice(-30)}:null;
   const lines=doc?imported(doc.payload.lines):readImportedLines(scope,ctx.locale);
   const allowed=lines.filter(x=>x.category!=="interest"||shareInterest);
   // Authored local selection by default, including owner. No marginal AI call for a greeting.
   const picked=selectLine(ctx,now,scope,state,allowed);
   if(!doc||JSON.stringify(remote)!==JSON.stringify(picked.state)){
    const rev=await writeSyncDocument(a,kind,doc?.revision??0,{state:picked.state,lines});if(rev===null)return null;
   }
   saveLineState(scope,ctx.locale,picked.state);saveImportedLines(scope,ctx.locale,lines);return picked.line;
  });if(result)return result;
 }throw Error("conflict");
}
export async function pullLexoLines(a:JourneyScope,locale:string){return transactSyncDocument(a,kindOf(locale),async doc=>{const scope=scopeOf(a);if(!doc)return readImportedLines(scope,locale);const lines=imported(doc.payload.lines);saveImportedLines(scope,locale,lines);return lines;});}
// Read current server version and merge only explicit additions, never replay a stale full list.
// A deletion replaces the whole list atomically; CAS prevents silent conflicts.
export async function updateLexoLines(a:JourneyScope,locale:string,add:readonly LexoLine[]|null){
 return transactSyncDocument(a,kindOf(locale),async doc=>{
  const scope=scopeOf(a),old=doc?imported(doc.payload.lines):readImportedLines(scope,locale),state=doc?parseLineState(doc.payload.state):readLineState(scope,locale);
  const lines=add===null?[]:mergeImportedLines(old,add);
  const rev=await writeSyncDocument(a,kindOf(locale),doc?.revision??0,{state,lines});if(rev===null)throw Error("conflict");
  saveImportedLines(scope,locale,lines);return lines;
 });
}
