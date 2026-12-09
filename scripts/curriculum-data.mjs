import {readFileSync} from "node:fs";
const read=path=>JSON.parse(readFileSync(new URL("../curriculum/"+path,import.meta.url),"utf8"));
export function project(record,kind){
 if(!["plan","ledger"].includes(kind))throw Error("Unknown curriculum projection: "+kind);
 const {shared}=record, specific=record[kind];
 if(!shared||!specific||Object.keys(specific).some(k=>Object.hasOwn(shared,k)))throw Error("Invalid curriculum field ownership");
 return {...shared,...specific};
}
export function loadCurriculum(lang,worldId="all"){
 const catalog=read("worlds/catalog.json");
 if(catalog.schemaVersion!==1)throw Error("Unsupported curriculum catalog schema");
 if(!Object.hasOwn(catalog.languages,lang))throw Error("Unknown language: "+lang);
 const selected=catalog.worlds.filter(w=>worldId==="all"||w.id===worldId);
 if(!selected.length)throw Error("Unknown world: "+worldId);
 const plan=project(catalog.languages[lang],"plan"),ledger=project(catalog.languages[lang],"ledger");
 plan.worlds=[];ledger.worlds=[];
 for(const w of selected){
  const entry=read("worlds/"+w.folder+"/"+lang+".json");
  if(entry.shared.id!==w.id)throw Error("Mismatched world: "+w.id);
  for(const [kind,result] of [["plan",plan],["ledger",ledger]])result.worlds.push({...project(entry,kind),phases:entry.phases.map(p=>project(p,kind))});
 }
 return {plan,ledger,extras:read("planning/expression-extras-prea1-b2.json")};
}
