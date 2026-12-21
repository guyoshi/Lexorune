import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("locked world: Lexo teases a surprise without saying when",()=>{
 const s=read("src/AdventureMap.tsx");
 assert.match(s,/Tenho uma surpresa guardada para você… mas ela ainda não está pronta\. Confia em mim: vai valer a espera\./);
 assert.match(s,/I've got a surprise saved for you… but it isn't ready yet\. Trust me: it'll be worth the wait\./);
 assert.doesNotMatch(s,/Volte quando terminar o primeiro mundo/);
});
test("newly unlocked world pulses once; phase unlock animation already existed",()=>{
 const atlas=read("src/WorldAtlas.tsx"),css=read("src/styles.css");
 assert.match(atlas,/just-unlocked/);assert.match(atlas,/lexorune:atlas-unlocked-seen/);
 assert.match(css,/@keyframes atlas-unlock-pulse/);
 assert.match(css,/\.world-node\.just-approved \.rune-icon\{animation:map-check-pop/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.atlas-node\.just-unlocked/);
});
test("locked Lexoville: grey glyph, bare lock, blurred backdrop behind Lexo",()=>{
 const nav=read("src/AdventureView.tsx"),css=read("src/styles.css"),app=read("src/LearnerApp.tsx");
 assert.match(nav,/nav-locked/);
 assert.match(css,/\.nav-item\.nav-locked \.nav-glyph>\.rune-icon\{filter:grayscale\(1\);opacity:\.45\}/);
 assert.match(css,/\.rune-nav \.nav-lock\{background:transparent/);
 assert.match(app,/sanctuary-blur-bg/);
 assert.match(css,/\.sanctuary-blur-bg\{[^}]*filter:blur\(22px\)/);
});
test("backpack flap shows the player avatar and pops on open",()=>{
 const s=read("src/BackpackScene.tsx"),review=read("src/Review.tsx");
 assert.match(s,/readAvatar\(user\)/);assert.match(s,/avatarAtlasCell/);
 assert.match(s,/playSfx\("popup"\)/);
 assert.match(review,/user=\{adventure\.user_id\}/);
});
test("selected marker keeps Lexo ears and tail decorative and non-interactive",()=>{
 const icon=read("src/MapNodeIcon.tsx"),css=read("src/styles.css");
 assert.match(icon,/isSelected&&<span className="map-fox" aria-hidden="true">/);
 assert.match(css,/\.map-fox\{[^}]*pointer-events:none/);
 assert.match(css,/\.state-completed\.is-selected \.map-stamp/);
});

// The whole selected button must be above sibling phases and optional nodes.
test("selected learner map node stacks above neighbouring nodes",()=>{
 const css=read("src/styles.css");
 assert.match(css,/\.world-stage \.archipelago-node\[aria-pressed="true"\],[\s\S]*?\.village-map \.village-node\[aria-pressed="true"\]\{z-index:6\}/);
});
