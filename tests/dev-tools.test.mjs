import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,statSync} from "node:fs";
import {devToolsEnabled} from "../src/lib/dev-tools.ts";
const root=new URL("../",import.meta.url);
// Regra permanente (Gui, 21/12/2026): telas de teste não aparecem em builds de release. Ficam atrás de devToolsEnabled
// (npm run dev, ou build de pré-visualização com VITE_DEV_TOOLS=1).
test("dev tools are off outside Vite dev and preview builds",()=>{assert.equal(devToolsEnabled,false);});
function files(dir){return readdirSync(dir).flatMap(n=>{const p=dir+"/"+n;return statSync(p).isDirectory()?files(p):/\.tsx$/.test(n)?[p]:[];});}
test("every screen with test-only controls imports devToolsEnabled",()=>{
 const base=new URL("src",root).pathname.replace(/^\/([A-Za-z]:)/,"$1"),marks=/Reiniciar teste|Restart test|Rever abertura|Replay opening|Simular 24h|Simulate 24h|Variante da nova aula|New lesson variety/;
 const bad=[];
 for(const f of files(base)){const t=readFileSync(f,"utf8");if(marks.test(t)&&!/devToolsEnabled/.test(t))bad.push(f.slice(base.length+1));}
 assert.deepEqual(bad,[]);
 const ref=readFileSync(new URL("src/StudioReferenceLesson.tsx",root),"utf8");
 assert.match(ref,/\{devToolsEnabled&&<label>\{l\("Variante da nova aula"/);
 assert.match(ref,/\{devToolsEnabled&&<button className="secondary"[^\n]*Reiniciar teste/);
 assert.match(readFileSync(new URL("src/ReferenceLessonFlow.tsx",root),"utf8"),/\{devToolsEnabled&&next==="waiting"&&onSimulateDay&&/);
});
