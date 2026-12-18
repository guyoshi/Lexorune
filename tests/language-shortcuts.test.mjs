import test from "node:test";import assert from "node:assert/strict";
import {taughtChunkExamples} from "../src/lib/chunk-patterns.ts";
import {shortcutsFor,shortcutsForChunk,lessonShortcutsForChunk} from "../src/lib/language-shortcuts.ts";
import {readFileSync} from "node:fs";
test("interactive slots are restricted to introduced words and target variety",()=>{const known=new Set(["need-water","map","ticket","need-help"]);const en=taughtChunkExamples("need-water","en-GB","pt-BR",known);assert.deepEqual(en.map(x=>x.variable),["water","a map","help","a ticket"]);const es=taughtChunkExamples("need-water","es-MX","pt-BR",known);assert.ok(es.some(x=>x.variable==="un boleto"));assert.equal(taughtChunkExamples("need-water","en-GB","pt-BR",new Set(["need-water"])).length,1);});
test("shortcuts depend on known target chunks, not support language",()=>{assert.equal(shortcutsFor("en-GB",new Set()).length,0);assert.deepEqual(shortcutsForChunk("en-GB","how").map(t=>t.id),["en-how"]);assert.equal(shortcutsForChunk("es-MX","how").length,0);assert.equal(shortcutsForChunk("es-MX","need-water")[0].id,"es-water");});

test("name exploration is unchanged in every supported target and UI locale",()=>{
 for(const variant of ["en-GB","en-US","es-ES","es-MX"])for(const ui of ["pt-BR","en-GB"]){
  const examples=taughtChunkExamples("my-name",variant,ui,new Set(["my-name"]));
  assert.deepEqual(examples.map(x=>x.variable),["Ana","Leo","Eva"]);
  assert.deepEqual(examples.map(x=>x.fixed+x.variable+x.suffix),["Ana","Leo","Eva"].map(name=>(variant.startsWith("es")?"Me llamo ":"My name is ")+name+"."));
  assert.deepEqual(lessonShortcutsForChunk(variant,"my-name",examples.length>1),[]);
 }
});
test("shared lesson hint policy removes only the redundant pattern and preserves standalone hints and library",()=>{
 assert.deepEqual(lessonShortcutsForChunk("es-ES","my-name",true),[]);
 assert.deepEqual(lessonShortcutsForChunk("en-GB","need-water",true),[]);
 assert.deepEqual(lessonShortcutsForChunk("en-US","need-water",false).map(t=>t.id),["en-need"]);
 assert.deepEqual(lessonShortcutsForChunk("es-ES","need-water",true).map(t=>t.id),["es-water"]);
 assert.deepEqual(lessonShortcutsForChunk("en-GB","how",false).map(t=>t.id),["en-how"]);
 assert.deepEqual(shortcutsFor("es-ES",new Set(["my-name"])).map(t=>t.id),["es-name"]);
 assert.deepEqual(taughtChunkExamples("hello","es-ES","pt-BR",new Set(["hello"])),[]);
 assert.equal(taughtChunkExamples("have-water","en-GB","pt-BR",new Set(["have-water","map"]))[0].fixed,"Have you got ");
});
test("all discovery lesson routes delegate to one shared exploration and hint policy",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 for(const file of ["src/IslandStudy.tsx","src/GreetingRevisionFlow.tsx","src/VillageReferenceLesson.tsx"]){
  const source=read(file);
  assert.match(source,/<(?:StandardLessonTemplate|LocalStandardLesson)/);
  assert.doesNotMatch(source,/<LessonChunkExamples/);
  assert.doesNotMatch(source,/<ChunkSwitcher|<LessonShortcut/);
 }
 assert.match(read("src/StandardLessonTemplate.tsx"),/view.explore&&p.known&&<LessonChunkExamples chunk=\{p.itemId\}/);
 const shared=read("src/ChunkSwitcher.tsx");
 assert.match(shared,/nameExample=\{chunk==="my-name"\}/);
 assert.match(shared,/hidePattern=\{examples.length>1\}/);
 assert.match(shared,/aria-pressed=\{i===selected\}/);
 assert.match(read("src/LanguageShortcuts.tsx"),/lessonShortcutsForChunk\(variant,chunk,hidePattern\)/);
 assert.match(read("src/Review.tsx"),/<ShortcutLibrary variant=\{variant\}/);
 assert.match(read("src/GreetingRevisionFlow.tsx"),/previewKnown,\.\.\.priorKnown/);
});
