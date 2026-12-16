import test from "node:test";import assert from "node:assert/strict";import {readFileSync,readdirSync} from "node:fs";
const css=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("seleção amarela vale também para a opção lilás (filho par)",()=>{
 const s=css("src/styles.css");
 const alt=[...s.matchAll(/\.choices \.choice:nth-child\(even\)[^{]*\{[^}]*\}/g)];
 assert.equal(alt.length,1);
 const rule=alt[0][0];
 for(const state of [":not(.selected)",":not([aria-pressed=true])",":not(.feedback-correct)",":not(.feedback-incorrect)",":not(:hover)"])assert.ok(rule.includes(state),"regra lilás sem "+state);
 assert.match(rule,/background:var\(--surface-2\)/);
 assert.match(s,/\/\* Seleção amarela em todo o sistema[^*]*\*\/\s*\.choice\.selected,\.choice\[aria-pressed=true\]\{background:var\(--cta\);color:var\(--on-cta\);border-color:var\(--gold\)\}/);
});
test("nenhum outro CSS pinta opção par sem abrir exceção para selecionada",()=>{
 for(const f of readdirSync(new URL("../src/",import.meta.url)).filter(x=>x.endsWith(".css"))){
  for(const m of css("src/"+f).matchAll(/([^{}]+)\{([^{}]*)\}/g)){
   const sel=m[1],body=m[2];
   if(/\.choice\b/.test(sel)&&/nth-child\(even\)/.test(sel)&&/background/.test(body)){assert.ok(/\.selected\b/.test(sel)&&/aria-pressed/.test(sel),f+": "+sel.trim().slice(-160));}
  }
 }
});
test("grade de idiomas conhecidos usa o mesmo estado selecionado e aria-pressed",()=>{
 const s=readFileSync(new URL("../src/KnownLanguages.tsx",import.meta.url),"utf8");
 assert.match(s,/className=\{"choice "\+\(on\?"selected":""\)\}/);
 assert.match(s,/aria-pressed=\{on\}/);
});
