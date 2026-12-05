import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultAdventure,chooseTarget,validAdventure,defaultProfile,validProfile} from '../src/lib/onboarding.ts';
test('target selection preserves separate instruction language',()=>{
 const a=chooseTarget({...defaultAdventure(),instruction_locale:'en-GB'},'es-ES');
 assert.equal(a.target_language,'es');assert.equal(a.instruction_locale,'en-GB');
 assert.equal(chooseTarget(a,'en-US').instruction_locale,'');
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
 assert.equal(validProfile(p),false);assert.equal(validProfile({...p,display_name:'Aluno'}),true);
});
