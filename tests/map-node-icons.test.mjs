import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("nine node kinds registered, disco ready without inventing the room",()=>{
 const s=read("src/MapNodeIcon.tsx");
 for(const k of ["phase","guardian","games","secret","postcard","phonetic","library","cinema","disco"]){
  assert.match(s,new RegExp(k+':"/map-nodes/'+k+'\\.svg"'),k);
  assert.ok(readFileSync(new URL("../public/map-nodes/"+k+".svg",import.meta.url)).length>5000,k+" asset exists");
 }
 // completed gold only for completable kinds; fixed optional events have none
 for(const k of ["phase","guardian","secret","postcard","phonetic"])
  assert.ok(readFileSync(new URL("../public/map-nodes/"+k+"-completed.svg",import.meta.url)).length>5000,k+" completed gold asset exists");
 for(const k of ["games","library","cinema","disco"])
  assert.ok(!existsSync(new URL("../public/map-nodes/"+k+"-completed.svg",import.meta.url)),k+" is a fixed optional event, no completed state");
 assert.match(s,/mapNodeCompletableKinds:readonly MapNodeKind\[\]=\["phase","guardian","secret","postcard","phonetic"\]/);
 assert.match(s,/mapNodeKinds/);
 assert.match(s,/completed\?mapNodeCompletedSrc\[kind\]:mapNodeIconSrc\[kind\]/);
});
test("states by ring/seal keep the type colour; Lexo head is a separate layer",()=>{
 const css=read("src/styles.css"),icon=read("src/MapNodeIcon.tsx");
 assert.match(css,/\.map-medallion\.state-locked>img\{filter:grayscale\(1\)/);
 assert.match(css,/\.map-medallion\.is-selected::after\{[^}]*border:4px solid #7C3AED/);
 assert.match(css,/@keyframes map-node-glow/);
 assert.doesNotMatch(icon,/badge-star/,"completed has no little star");
 assert.match(icon,/mapNodeCompletedSrc/,"completed is the two-tone gold variant");
 assert.doesNotMatch(css,/\.map-medallion\.state-completed::after/,"no gold rim overlay; the medallion itself is gold");
 assert.match(icon,/badge-lock/);
 assert.match(icon,/map-node-number/);
 assert.match(css,/\.map-node-number\{[^}]*left:50%;bottom:3px;transform:translateX\(-50%\)/,"number inside the medallion");
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.map-medallion\.is-selected>img/);
 // head floats above the map, below UI, in both map engines
 const all=css+read("src/village-preview.css");
 const z=sel=>Number(all.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\{[^}]*z-index:(\\d+)"))[1]);
 assert.ok(z(".archipelago-pointer")>z(".archipelago-node"));
 assert.ok(z(".world-lexo-head")>z(".village-node"),"village/forest head above nodes");
 assert.ok(z(".world-lexo-head")<z(".map-review-overlay"),"review UI above head");
 assert.match(css,/\.world-lexo-head\{[^}]*pointer-events:none/);
});
test("maps use type icons; secret stays hidden until revealed; no text glyphs",()=>{
 const island=read("src/ArchipelagoMap.tsx"),world=read("src/WorldLearnerMap.tsx");
 assert.match(island,/kind=\{guardian\?"guardian":"phase"\}/);
 assert.match(island,/kind="games"/);
 assert.match(island,/"phonetic":s\.id\.includes\("\.postcard\."\)\?"postcard":"secret"/);
 assert.match(island,/known\?<MapNodeIcon[^>]*>:<MapSecretGlimmer\/>/);
 assert.match(world,/function spaceKind/);
 assert.match(world,/open\?<MapNodeIcon kind=\{spaceKind\(s\.kind\)\}/);
 assert.match(world,/world-lexo-head/);
 for(const s of [island,world])assert.doesNotMatch(s,/✧|✦|⚔|"✓"/);
});
test("review seal is one drawing for node, round button and counter",()=>{
 const icon=read("src/MapNodeIcon.tsx"),btn=read("src/MapReviewButton.tsx"),island=read("src/ArchipelagoMap.tsx");
 assert.match(icon,/export function ReviewSeal/);
 assert.match(icon,/reviewDue&&<span className="map-node-review"><ReviewSeal/);
 assert.match(btn,/<ReviewSeal size=\{34\}\/>/);
 assert.match(btn,/round-badge/);
 assert.match(island,/reviewDue=\{due\.has\(p\.id\)\}/);
});
test("review colour is turquoise everywhere, never gold, seal glued and pulsing (Gui)",()=>{
 const icon=read("src/MapNodeIcon.tsx"),css=read("src/styles.css");
 assert.match(icon,/export const REVIEW_COLOR="#0E9594"/);
 assert.match(icon,/fill=\{REVIEW_COLOR\}/);
 assert.doesNotMatch(icon,/FFD166/,"seal must not be gold: gold means completed");
 assert.match(css,/--review:#0E9594/);
 // glued to the medallion edge, gentle pulse, reduced motion respected
 assert.match(css,/\.map-node-review\{position:absolute;z-index:2;top:-3px;right:-3px;[^}]*animation:map-review-seal-pulse/);
 assert.match(css,/@keyframes map-review-seal-pulse/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.map-node-review\{animation:none/);
 // every review icon surface uses the single colour; no gold review leftovers
 assert.match(css,/\.round-button\[data-icon="reviewagain"\]\{background:var\(--review\)/);
 assert.match(css,/\.map-review-overlay \.round-button\{background:var\(--surface\)\}/);
 assert.match(css,/\.map-review-mark\{[^}]*background:var\(--review\)/);
 assert.doesNotMatch(css,/map-review[^}]*#FFD166|map-review[^}]*255,209,102/);
});
test("single source: every map consumes MapNodeIcon, no per-map node drawing",()=>{
 for(const f of ["ArchipelagoMap","WorldLearnerMap","VillagePreview","UpcomingWorldPreview"])
  assert.match(read("src/"+f+".tsx"),/<MapNodeIcon /,f);
 for(const f of ["ArchipelagoMap","WorldLearnerMap","VillagePreview","UpcomingWorldPreview"])
  assert.doesNotMatch(read("src/"+f+".tsx"),/✧|✦|⚔|▶|♟|▣|"✓"/,f);
 // glyphs defined once, in the library component only
 for(const f of ["ArchipelagoMap","WorldLearnerMap","VillagePreview","UpcomingWorldPreview"])
  assert.doesNotMatch(read("src/"+f+".tsx"),/case "(phase|guardian|games|secret|postcard|phonetic|library|cinema|disco)":/,f);
});

test("completed + selected stays gold with the selection ring (Gui bug)",()=>{
 const icon=read("src/MapNodeIcon.tsx"),css=read("src/styles.css");
 // selection is orthogonal: not a state that can override completed
 assert.match(icon,/export type MapNodeState="locked"\|"available"\|"completed"/);
 assert.doesNotMatch(icon,/MapNodeState=[^;]*"selected"/);
 assert.match(icon,/selected=false/);
 assert.match(icon,/isSelected=selected&&state!=="locked"/,"locked is never selectable");
 assert.match(icon,/state-"\+shown\+\(isSelected\?" is-selected":""\)/,"completed class and ring class coexist");
 assert.match(icon,/completed\?mapNodeCompletedSrc\[kind\]:mapNodeIconSrc\[kind\]/,"gold variant chosen by completed, untouched by selection");
 assert.match(css,/\.map-medallion\.is-selected::after\{[^}]*border:4px solid #7C3AED/);
 assert.match(css,/\.map-medallion\.is-selected\{transform:scale\(1\.14\)\}/);
 // every map passes selection separately and keeps completed priority
 const island=read("src/ArchipelagoMap.tsx"),world=read("src/WorldLearnerMap.tsx");
 assert.match(island,/selected=\{selected&&open\} state=\{!open\?"locked":p\.state==="approved"\?"completed":"available"\}/);
 assert.match(island,/reviewDue=\{due\.has\(p\.id\)\} selected=/,"review seal survives completed+selected");
 // review seal paints above the selection ring/glow, whole and legible (Gui)
 assert.match(css,/\.map-medallion\.is-selected::after\{[^}]*z-index:1/);
 assert.match(css,/\.map-node-review\{position:absolute;z-index:2;/);
 assert.match(world,/selected=\{selected\} state=\{state==="approved"\?"completed":"available"\}/);
 assert.match(world,/selected=\{current\?\.id===extra\.phaseId\} state=\{b\.state==="approved"\?"completed":"available"\}/);
 for(const f of ["ArchipelagoMap","WorldLearnerMap","VillagePreview","UpcomingWorldPreview"])
  assert.doesNotMatch(read("src/"+f+".tsx"),/state=\{[^}]*"selected"/,f+" must not pass selected as state");
});
