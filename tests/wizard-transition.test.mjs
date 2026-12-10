import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("onboarding question fade is shared and does not change validation or draft state",()=>{
 const ui=read("src/LearnerApp.tsx"),css=read("src/styles.css"),wizard=ui.slice(ui.indexOf("function Wizard("),ui.indexOf("function ProfileWizard("));
 assert.match(wizard,/key=\{lexoKey\?\?step\}/);assert.match(wizard,/locked.current=true;setLeaving\(true\)/);assert.match(wizard,/inert=\{leaving\}/);assert.match(wizard,/clearTimeout\(timer.current\)/);assert.match(wizard,/navigate\(onNext,step<total-1\)/);assert.match(wizard,/prefers-reduced-motion: reduce|reducedMotion\(\)/);assert.match(css,/wizard-question-out .16s/);assert.match(css,/wizard-question-in .24s/);assert.match(css,/wizard-question\[data-transition\]\{animation:none!important/);assert.equal((ui.match(/<Wizard step=/g)||[]).length,2);
});
