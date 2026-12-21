import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,existsSync,statSync} from "node:fs";
import {lexoVoice,lexoVoiceMoments,lexoFaces,genericPraisePatterns} from "../src/lib/lexo-voice.ts";
const root=new URL("../",import.meta.url);
// Regra permanente (Gui, 21/12/2026): a reação do app é a voz do Lexo, com humor seco e uma expressão da cabeça dele.
// Nenhum mundo ou aula nova pode trazer elogio genérico solto. Toda reação passa por src/lib/lexo-voice.ts.
test("every Lexo moment has PT and EN lines, a real expression file and no generic praise",()=>{
 for(const [moment,entry] of Object.entries(lexoVoiceMoments)){
  assert.ok(lexoFaces.includes(entry.face),moment+" face");
  assert.ok(existsSync(new URL("public/mascot/lexo-head-"+entry.face+".webp",root)),moment+" needs public/mascot/lexo-head-"+entry.face+".webp");
  assert.ok(entry.lines.length>=1,moment);
  for(const [pt,en] of entry.lines){
   assert.ok(pt.trim()&&en.trim()&&pt!==en,moment+" must have distinct PT and EN text");
   assert.ok(pt.length<=170&&en.length<=170,moment+" stays short");
   for(const re of genericPraisePatterns){assert.doesNotMatch(pt,re,moment);assert.doesNotMatch(en,re,moment);}
  }
 }
});
test("lexoVoice is stable per seed and follows the interface language",()=>{
 const a=lexoVoice("stage.passed","pt-BR","run-1"),b=lexoVoice("stage.passed","pt-BR","run-1");
 assert.deepEqual(a,b);
 assert.notEqual(lexoVoice("stage.passed","en-GB","x").say,lexoVoice("stage.passed","pt-BR","x").say);
 assert.equal(lexoVoice("meet","en-GB").face,lexoVoiceMoments.meet.face);
});
function files(dir){return readdirSync(dir).flatMap(n=>{const p=dir+"/"+n;return statSync(p).isDirectory()?files(p):/\.(ts|tsx)$/.test(n)?[p]:[];});}
test("no screen or lesson writes generic praise as loose text",()=>{
 // Aniversário e feriados do Lexo têm catálogo próprio de "Parabéns!" de verdade; o resto da interface não.
 const allowed=new Set(["lib/lexo-voice.ts","lib/lexo-lines.ts","lib/lexo-calendar.ts"]);
 const base=new URL("src",root).pathname.replace(/^\/([A-Za-z]:)/,"$1");
 const bad=[];
 for(const f of files(base)){
  const rel=f.slice(base.length+1).replaceAll("\\","/");
  if(allowed.has(rel))continue;
  const text=readFileSync(f,"utf8");
  for(const re of genericPraisePatterns)if(re.test(text))bad.push(rel+" · "+re.source);
 }
 assert.deepEqual(bad,[],"Use lexoVoice(<momento>) em vez de texto genérico. Se faltar um momento, crie-o em src/lib/lexo-voice.ts");
});
