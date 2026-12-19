import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("home waits for the real overview and greeting context before showing copy",()=>{
 const home=read("src/AdventureView.tsx"),greeting=read("src/LexoGreeting.tsx");
 assert.match(home,/if\(!data&&!failed\)return <LexoLoading\/>/);
 assert.match(greeting,/if\(\(!ready&&!error\)\|\|slotsPending\)return/);
 assert.match(greeting,/if\(!line\)return <LexoLoading\/>/);
 assert.doesNotMatch(greeting,/if\(!data\|\|!ready&&!error\)/);
 assert.match(greeting,/if\(!data\|\|error\)\{local\(true\);return;\}/);
});
test("release lookup participates in loading and only opens after the shared reveal",()=>{
 const note=read("src/ReleaseNotice.tsx"),loader=read("src/LexoTransition.tsx");
 assert.match(note,/if\(checking\)return <LexoLoading\/>/);
 assert.match(note,/useLayoutEffect\(\(\)=>\{if\(transitionReady&&open&&dialog.current/);
 assert.match(note,/setTimeout\(\(\)=>finish\(false\),8000\)/);
 assert.match(loader,/if\(!booted.current\|\|reducedMotion\(\)\)\{setPhase\("ready"\);return;\}/);
 assert.doesNotMatch(loader,/Estou preparando tudo|I'm getting everything ready/);
});
test("all four main tabs share a single silent control between flag and menu",()=>{
 const menu=read("src/AccountMenu.tsx"),home=read("src/AdventureView.tsx"),learner=read("src/LearnerApp.tsx");
 assert.match(menu,/header-flag[\s\S]*showSilent&&active&&<SilentToggle[\s\S]*className="menu-button header-settings"/);
 assert.doesNotMatch(home,/<SilentToggle/);
 assert.match(learner,/<AccountMenu showSilent=\{\["home","map","sanctuary","review"\]\.includes\(view\)\}/);
 for(const path of ["src/AdventureMap.tsx","src/Review.tsx","src/SanctuaryLearner.tsx"])assert.doesNotMatch(read(path),/<SilentToggle/);
});
