import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("home daily rows share three columns, with a fixed trailing indicator",()=>{
 const css=read("src/styles.css");
 assert.match(css,/\.home-review-area>\.daily-objective\{display:grid;grid-template-columns:24px minmax\(0,1fr\) 25px/);
 assert.match(css,/\.daily-objective>:is\(\.daily-objective-dot,\.review-done-check\)\{position:static;[^}]*justify-self:end/);
 assert.doesNotMatch(css,/\.home-review-area>\.recommended-review\{[^}]*flex-direction:column/);
 assert.doesNotMatch(css,/\.home-review-area>\.recommended-review>span:not\(\.review-done-check\)\{flex:0/);
 assert.match(css,/\.map-review-overlay\{[^}]*position:absolute/);
 const source=read("src/AdventureView.tsx");
 assert.match(source,/className=.*recommended-review daily-objective/);
 assert.match(source,/className=.*daily-objective daily-lesson/);
 assert.match(source,/onReview\(!pending\)/);
});
test("home no longer shows a permanent deferred speech message, but controls and recovery remain",()=>{
 const home=read("src/AdventureView.tsx");
 assert.doesNotMatch(home,/DeferredSpeechHint/);
 assert.match(read("src/AccountMenu.tsx"),/<SilentToggle key=\{active\.id\+":"\+active\.target_locale\} scope=\{active\}\/>/);
 assert.match(read("src/SilentMode.tsx"),/export function DeferredSpeechHint/);assert.doesNotMatch(read("src/SilentMode.tsx"),/A fala volta na revisão/);
 assert.match(read("src/lib/silent-mode.ts"),/deferredPriority/);
});
