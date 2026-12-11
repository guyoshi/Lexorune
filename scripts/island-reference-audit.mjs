import {readFileSync} from "node:fs";
import {referenceInventory} from "../src/lib/worlds/island/reference-inventory.ts";
for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
 const inv=referenceInventory(locale),audit=JSON.parse(readFileSync(new URL("../curriculum/worlds/01-island/audit-"+locale.slice(0,2)+".json",import.meta.url),"utf8"));
 const sourceIds=new Set(inv.sources),summary={};
 for(const e of audit.entries){const row=summary[e.decision]??={records:0,linked:0,unlinked:[]};row.records++;if(sourceIds.has(e.id))row.linked++;else row.unlinked.push(e.id);}
 console.log(JSON.stringify({locale,authoredIds:inv.chunks.length,listeningIds:inv.listening.length,writingIds:inv.writing.length,checkableSpeakingIds:inv.speaking.length,summary,warning:"Source linkage, not linguistic sense equivalence, lexical families or human mastery."},null,2));
}
