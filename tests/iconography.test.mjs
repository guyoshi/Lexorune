import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
// Emoji pictográfico não é ícone de UI (Gui, 18/12/2026). Ficheiros migrados
// para a biblioteca src/Icon.tsx; emoji de conteúdo pedagógico vive fora daqui.
const migrated=["src/Icon.tsx","src/Tip.tsx","src/BackIcon.tsx","src/EnchantedDoors.tsx","src/ForestDoors.tsx",
 "src/SoundHunt.tsx", // SoundHunt3 fora: emojis são as figuras-objeto em estudo (conteúdo)"src/GameHowTo.tsx","src/FeedbackSheet.tsx","src/ReportFlag.tsx",
 "src/StudioProductFeedback.tsx","src/CountrySelect.tsx","src/ExchangePreferences.tsx","src/StudioLexoCatalogue.tsx",
 "src/StudioWorldCatalogue.tsx","src/NativeLessonAid.tsx","src/SettingsView.tsx",
 "src/lib/feedback.ts","src/lib/collections/game-howto.ts"];
const pictograph=/[\u{1F300}-\u{1FAFF}]/u;
test("migrated UI files contain no emoji icons",()=>{
 for(const f of migrated)assert.doesNotMatch(read(f),pictograph,f+" voltou a usar emoji como UI");
});
test("icon library is the single source with standard sizes and 44px icon buttons",()=>{
 const icon=read("src/Icon.tsx"),css=read("src/styles.css");
 assert.match(icon,/iconSizes=\{inline:16,button:20,standard:24,highlight:32\}/);
 assert.match(icon,/export function IconButton/);
 assert.match(css,/\.icon-button\{width:44px;height:44px;min-width:44px;min-height:44px/);
 assert.match(read("src/BackIcon.tsx"),/from "\.\/Icon"/);
});
test("?/i/! unified in Tip: help, info and pulsing alert modes",()=>{
 const tip=read("src/Tip.tsx");
 assert.match(tip,/kind\?:"help"\|"note"\|"info"\|"alert"\|"translate"/);
 assert.match(tip,/alert=kind==="alert"\|\|note&&important/);
 assert.match(tip,/data-tip-kind=/);
 assert.match(tip,/<Icon name=\{kind==="translate"\?"translate":note\?"info":"help"\}/);
});
