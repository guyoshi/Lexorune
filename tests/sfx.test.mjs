import test from "node:test";import assert from "node:assert/strict";
import {SFX,sfxDuration,playSfx,setSfxEnabled,sfxEnabled,installSfx} from "../src/lib/sfx.ts";
test("todos os sons são curtos, audíveis e bem formados",()=>{
 for(const [name,tones] of Object.entries(SFX)){
  assert.ok(tones.length>0,name);
  assert.ok(sfxDuration(name)<=1.2,name+" duração");
  for(const t of tones){assert.ok(t.f>=200&&t.f<=2000,name+" frequência");assert.ok(t.d>0&&t.t>=0,name+" tempo");}
 }
});
test("acerto sobe, erro desce (suave, sem punição)",()=>{
 const f=n=>SFX[n].map(x=>x.f);
 assert.ok(f("correct")[2]>f("correct")[0]);
 assert.ok(f("incorrect")[1]<f("incorrect")[0]);
 assert.ok(Math.max(...SFX.incorrect.map(x=>x.g??1))<=Math.max(...SFX.correct.map(x=>x.g??1)));
});
test("preferência desliga os sons e ambiente sem áudio não quebra",()=>{
 setSfxEnabled(false);assert.equal(sfxEnabled(),false);assert.equal(playSfx("correct"),false);
 setSfxEnabled(true);assert.equal(playSfx("correct"),false);
 assert.equal(typeof installSfx(),"function");
});
