import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {partitionLessonPrompt} from "../src/lib/lesson-prompt-layout.ts";
const isInstruction=x=>x.kind==="instruction";
test("first instruction group is separate from full-width scene, passage and controls",()=>{
 const scene={kind:"scene"},first={kind:"instruction"},second={kind:"instruction"},passage={kind:"passage"},question={kind:"instruction"},audio={kind:"audio"};
 assert.deepEqual(partitionLessonPrompt([scene,first,second,passage,question,audio],isInstruction),{instruction:[first,second],body:[scene,passage,question,audio]});
 assert.deepEqual(partitionLessonPrompt([first,scene,audio],isInstruction),{instruction:[first],body:[scene,audio]});
 assert.deepEqual(partitionLessonPrompt([scene,passage,audio],isInstruction),{instruction:[],body:[scene,passage,audio]});
});
test("shared lesson prompt uses the official speech bubble without visible repeated name",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const prompt=read("src/LessonPrompt.tsx");
 assert.match(prompt,/partitionLessonPrompt\(flattenPrompt\(children\),isInstruction\)/);
 assert.match(prompt,/<RuneCompanion mood=\{mood\} showName=\{false\}>/);
 assert.match(prompt,/<div className="lesson-prompt-body">\{renderPrompt\(body\)\}/);
 assert.match(prompt,/<ReportFlag/);
 assert.doesNotMatch(prompt,/<strong>Lexo<\/strong>/);
 assert.match(read("src/StandardLessonTemplate.tsx"),/<LessonPrompt/);
 assert.match(read("src/lesson-guidance.css"),/\.lesson-mentor>\.rune-dialogue\{flex:1;min-width:0/);
});
