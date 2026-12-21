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
 assert.match(s,/isStage\?<span className="map-stamp">/);
});
test("stage states use shared stamps and selection does not replace completion",()=>{
 const css=read("src/styles.css"),icon=read("src/MapNodeIcon.tsx");
 assert.match(css,/--map-complete:#dcefd3/);assert.match(css,/--map-locked:#d9d9d9/);
 assert.match(css,/\.state-completed\.is-selected \.map-stamp/);
 assert.match(icon,/state-"\+shown\+\(isSelected\?" is-selected":""\)/);
 assert.match(icon,/state==="locked"&&<LockBadge/);assert.match(icon,/className="map-fox"/);
});
test("maps use type icons; secret stays hidden until revealed; no text glyphs",()=>{
 const island=read("src/ArchipelagoMap.tsx"),world=read("src/WorldLearnerMap.tsx");
 assert.match(island,/kind=\{guardian\?"guardian":"phase"\}/);
 assert.match(island,/kind="games"/);
 assert.match(island,/"phonetic":s\.id\.includes\("\.postcard\."\)\?"postcard":"secret"/);
 assert.match(island,/known\?<MapNodeIcon[^>]*>:<MapSecretGlimmer\/>/);
 assert.match(world,/function spaceKind/);
 assert.match(world,/open\?<MapNodeIcon kind=\{spaceKind\(s\.kind\)\}/);
 assert.match(world,/selected=\{selected\}/);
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

test("completed selection retains its state and review badge",()=>{
 const icon=read("src/MapNodeIcon.tsx"),island=read("src/ArchipelagoMap.tsx"),world=read("src/WorldLearnerMap.tsx");
 assert.match(icon,/isSelected=selected&&state!=="locked"/);
 assert.match(icon,/reviewDue&&<span className="map-node-review"/);
 assert.match(island,/reviewDue=\{due\.has\(p\.id\)\}/);
 assert.match(world,/selected=\{selected\} state=\{state==="approved"\?"completed":"available"\}/);
});
