import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {extraStages} from "../src/lib/expression-extras.ts";

const sceneNames=["hidden-greeting","kindness-fountain","visit-postcard","coast-postcard"];
test("each discoverable scene has a small light and dark WebP, loaded only in its encounter",()=>{
 assert.equal(extraStages.length,sceneNames.length);
 const screen=readFileSync(new URL("../src/ExpressionDiscovery.tsx",import.meta.url),"utf8");
 for(const name of sceneNames)for(const mode of ["light","dark"]){
  const file=new URL(`../public/worlds/01-island/discoveries/${name}-${mode}.webp`,import.meta.url);
  const header=readFileSync(file).subarray(0,12);
  assert.equal(header.toString("ascii",0,4),"RIFF");
  assert.equal(header.toString("ascii",8,12),"WEBP");
  assert.ok(statSync(file).size<100_000,`${name}-${mode} exceeds 100 KB`);
 }
 assert.match(screen,/optional-scene/);
 assert.match(screen,/\$\{scene\}-light\.webp/);
 assert.match(screen,/\$\{scene\}-dark\.webp/);
 const map=readFileSync(new URL("../src/ArchipelagoMap.tsx",import.meta.url),"utf8");
 assert.doesNotMatch(map,/01-island\/discoveries\/.*webp/);
});

test("optional props have mapped island locations and secrets reveal before entry",()=>{
 for(const stage of extraStages){assert.ok(stage.position.x>0&&stage.position.x<1672);assert.ok(stage.position.y>0&&stage.position.y<941);}
 const map=readFileSync(new URL("../src/ArchipelagoMap.tsx",import.meta.url),"utf8");
 const view=[readFileSync(new URL("../src/AdventureView.tsx",import.meta.url),"utf8"),readFileSync(new URL("../src/AdventureMap.tsx",import.meta.url),"utf8")].join("\n");
 assert.match(map,/extraStages\.map\(s=><g/);
 assert.match(map,/extra-revealing/);
 assert.match(view,/playSfxOnce\("discovery",key\+":reveal:"\+s\.id\)/);
 assert.match(view,/if\(!revealed\.includes\(s\.id\)\)/);
});

test("optional markers keep their touch area without legacy decorative discs",()=>{
 const css=readFileSync(new URL("../src/optional-discovery.css",import.meta.url),"utf8");
 assert.doesNotMatch(css,/\.world-node\.extra-node:not\(\.extra-secret\)::before/);
 assert.doesNotMatch(css,/\.learner-map \.village-node:not\(\.secret-clue\)::before/);
});
