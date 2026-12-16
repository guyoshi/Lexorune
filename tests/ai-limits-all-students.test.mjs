import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const sql=readFileSync("supabase/migrations/20261216185000_ai_limits_all_students.sql","utf8");
test("a reserva de IA vale para qualquer aluno e aplica os limites da ADR-0021",()=>{
 assert.doesNotMatch(sql,/8952017f/);
 assert.match(sql,/v_calls>=20/);assert.match(sql,/>70000/);assert.match(sql,/>140000/);
 for(const code of ["user_limit","user_tokens","house_tokens"])assert.match(sql,new RegExp("return '"+code+"'"));
 assert.match(sql,/revoke all on function public\.lexorune_ai_pilot_reserve[\s\S]*grant execute[\s\S]*service_role/);
});
test("as funções de borda devolvem o código de limite e nenhuma liga IA ao aluno por esta migração",()=>{
 const f=readFileSync("supabase/functions/native-ai-pilot/index.ts","utf8");
 assert.match(f,/reservation\.data!=="reserved"\)return reply\(\{error:reservation\.data\},429\)/);
 assert.doesNotMatch(sql.replace(/^--.*$/gm,""),/LEXORUNE_AI_PILOT_ENABLED|update public\.profiles/);
});
test("o painel mostra alerta a 80% (16 chamadas, 56 000 tokens; casa 112 000)",()=>{
 assert.match(sql,/calls>=16 or tokens>=56000/);assert.match(sql,/>=112000/);
});
