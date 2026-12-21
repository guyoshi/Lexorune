import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
test("o Estúdio mostra os créditos Fish e abre a página para adicionar, sem expor a chave",()=>{
 const fn=readFileSync("supabase/functions/course-audio/index.ts","utf8"),ui=readFileSync("src/AudioAdmin.tsx","utf8");
 assert.match(fn,/api\.fish\.audio\/wallet\/self\/api-credit/);
 assert.match(fn,/action==="credits"[\s\S]{0,900}reply\(Number\.isFinite\(credit\)\?\{credit\}/);
 assert.doesNotMatch(fn.slice(fn.indexOf('action==="credits"'),fn.indexOf("const cat=await cache")),/reply\(\{[^}]*key[^}]*:\s*key/);
 assert.match(ui,/action:"credits"/);assert.match(ui,/Adicionar créditos/);assert.match(ui,/fish\.audio\/app\/developers/);
});
