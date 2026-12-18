import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {discoveryLanguageNote} from "../src/lib/discovery-language-notes.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("grammar recap requires practice or approval; orientation alone may precede lesson",()=>{
 const s=read("src/IslandStudy.tsx");
 assert.match(s,/\(phase\.chunks\.length===0\|\|practiced\|\|approval\)&&<Tip/);
 assert.doesNotMatch(s,/important seenKey=\{phaseId\}/);
 assert.match(s,/const discoveryNote=a\.kind==="discover"\?discoveryLanguageNote/);assert.match(s,/notes=\{discoveryNote\|\|bridge\|\|scaffold\.length>0/);assert.match(read("src/StandardLessonTemplate.tsx"),/notes=\{kind==="discover"\?p.notes:undefined\}/);assert.match(read("src/LessonPrompt.tsx"),/notes&&<Tip kind="info"/);
 assert.match(s,/<Tip kind=\{phase\.chunks\.length===0\?"help":"note"\} label=\{phase\.chunks\.length===0\?l\("Orientação da fase","Stage guidance"\):l\("Resumo gramatical","Grammar recap"\)\}/);assert.doesNotMatch(s,/<summary>\{l\("Resumo gramatical","Grammar recap"\)\}/);
});
test("greeting notes do not reveal later expressions; variants and support language respected",()=>{
 for(const v of ["es-ES","es-MX"]){assert.match(discoveryLanguageNote("hello",v,"pt-BR"),/hola/);assert.doesNotMatch(discoveryLanguageNote("hello",v,"en-GB"),/Buenos días/);assert.match(discoveryLanguageNote("morning",v,"en-GB"),/Buenos días/);}
 for(const v of ["en-GB","en-US"]){assert.match(discoveryLanguageNote("hello",v,"en-GB"),/hello/);assert.doesNotMatch(discoveryLanguageNote("hello",v,"pt-BR"),/Good morning/);}
 assert.equal(discoveryLanguageNote("unknown","en-GB","pt-BR"),"");
});
test("library uses the shared catalogue with all six genres; preview never changes learner progress",()=>{
 const room=read("src/RoomCollection.tsx"),map=read("src/VillagePreview.tsx"),model=read("src/lib/collections/model.ts"),catalogue=read("src/lib/collections/catalogue.ts");
 assert.match(catalogue,/books:readonly Book\[\]=\[\.\.\.lostTravellerBooks,\.\.\.whoseBagBooks,\.\.\.hazelBooks\]/);
 for(const id of ["adventure","culture","history","humour","mystery","classics"])assert.match(model,new RegExp('id:"'+id+'"'));
 assert.match(map,/<RoomExperience kind=\{room\} variant=\{target\} approved=\{\[\.\.\.done,[^}]+\]\} preview/);
 assert.match(room,/!preview&&adventureId\?collectionKey/);assert.doesNotMatch(room,/world_approvals|\.rpc\(/);
});

test("shared help has three levels and memory requires an explicit eligible affirmative action",()=>{const t=read("src/Tip.tsx"),m=read("src/MemoryConsent.tsx");assert.match(t,/note\?"info":"help"/);assert.match(t,/note&&important&&!done\?" tip-blink"/);assert.match(m,/personalisation_consent:allow&&eligible/);assert.match(m,/onClick=\{\(\)=>void finish\(true\)\}/);assert.match(m,/onClick=\{\(\)=>void finish\(false\)\}/);assert.doesNotMatch(m,/type="checkbox"|defaultChecked/);});
