import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {discoveryLanguageNote} from "../src/lib/discovery-language-notes.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("grammar recap requires practice or approval; orientation alone may precede lesson",()=>{
 const s=read("src/IslandStudy.tsx");
 assert.match(s,/\(phase\.chunks\.length===0\|\|practiced\|\|approval\)&&<Tip/);
 assert.doesNotMatch(s,/important seenKey=\{phaseId\}/);
 assert.match(s,/study&&a\.kind==="discover"&&\(\(\)=>\{const note=discoveryLanguageNote/);
 assert.match(s,/<Tip kind=\{phase\.chunks\.length===0\?"help":"note"\} label=\{phase\.chunks\.length===0\?l\("Orientação da fase","Stage guidance"\):l\("Resumo gramatical","Grammar recap"\)\}/);assert.doesNotMatch(s,/<summary>\{l\("Resumo gramatical","Grammar recap"\)\}/);
});
test("greeting notes do not reveal later expressions; variants and support language respected",()=>{
 for(const v of ["es-ES","es-MX"]){assert.match(discoveryLanguageNote("hello",v,"pt-BR"),/hola/);assert.doesNotMatch(discoveryLanguageNote("hello",v,"en-GB"),/Buenos días/);assert.match(discoveryLanguageNote("morning",v,"en-GB"),/Buenos días/);}
 for(const v of ["en-GB","en-US"]){assert.match(discoveryLanguageNote("hello",v,"en-GB"),/hello/);assert.doesNotMatch(discoveryLanguageNote("hello",v,"pt-BR"),/Good morning/);}
 assert.equal(discoveryLanguageNote("unknown","en-GB","pt-BR"),"");
});
test("library shell is linked to optional map and contains no authored books",()=>{
 const room=read("src/LibraryRoom.tsx"),map=read("src/VillagePreview.tsx");
 assert.match(room,/libraryCatalogue:readonly Book\[\]=\[\]/);
 for(const id of ["adventure","culture","history","humour","mystery","classics"])assert.match(room,new RegExp('id:"'+id+'"'));
 assert.match(map,/library\?<LibraryRoom\/>:extra\?/);
 assert.doesNotMatch(room,/supabase|localStorage|world_approvals/);
});
