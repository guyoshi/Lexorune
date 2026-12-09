import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultAdventure,chooseTarget,validAdventure,defaultProfile,validProfile,editableProfile,preferencePatch} from '../src/lib/onboarding.ts';
test('target selection preserves unified support locale',()=>{
 const a=chooseTarget({...defaultAdventure(),instruction_locale:'en-GB'},'es-ES');
 assert.equal(a.target_language,'es');assert.equal(a.instruction_locale,'en-GB');
 assert.equal(chooseTarget(a,'en-US').instruction_locale,'en-GB');
});
test('adventure validates objective, variant and duration',()=>{
 const a={...chooseTarget(defaultAdventure(),'es-ES'),instruction_locale:'en-GB',goal:'work',self_reported_level:'beginner',daily_minutes:15};
 assert.equal(validAdventure(a),true);
 assert.equal(validAdventure({...a,instruction_locale:'es-MX'}),false);
 assert.equal(validAdventure({...a,daily_minutes:5}),false);
 assert.equal(validAdventure({...a,target_locale:'en-US'}),false);
});
test('profile requires a name and a native language',()=>{
 const p=defaultProfile('test');
 assert.equal(validProfile(p),false);assert.equal(validProfile({...p,display_name:'Aluno'}),false);assert.equal(validProfile({...p,display_name:'Aluno',origin_country:'BR',native_language:'pt-BR'}),true);assert.equal(validProfile({...p,display_name:'Aluno',residence_country:'PT',native_language:'pt-PT'}),true);assert.equal(validProfile({...p,display_name:'Aluno',origin_country:'BR',native_language:'invalid'}),false);
});

test("profile settings never resend read-only database metadata",()=>{const p={...defaultProfile('test'),created_at:'2026-12-05',future_field:123,theme:'dark',interface_locale:'en-GB'};assert.equal(editableProfile(p).theme,'dark');assert.equal(editableProfile(p).interface_locale,'en-GB');assert.ok(!('created_at' in editableProfile(p)));assert.ok(!('user_id' in editableProfile(p)));assert.ok(!('future_field' in editableProfile(p)));assert.deepEqual(preferencePatch({...p,display_name:'name'}),{interface_locale:'en-GB',native_language:'other',theme:'dark',sound_enabled:true});assert.deepEqual(preferencePatch({theme:'dark'}),{theme:'dark'});});

test("new profiles explicitly save light theme, without changing existing choices",()=>{const p=defaultProfile("new");assert.equal(p.theme,"light");assert.equal(editableProfile(p).theme,"light");for(const theme of ["light","dark","auto"]){assert.equal(editableProfile({...p,theme}).theme,theme);assert.deepEqual(preferencePatch({theme}),{theme});}});
