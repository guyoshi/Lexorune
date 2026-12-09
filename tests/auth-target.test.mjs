import test from "node:test";
import assert from "node:assert/strict";
import {targetDisplay} from "../src/lib/target-display.ts";
import {validNewPassword,recoverForUser} from "../src/lib/auth-flow.ts";
test("all four target variants use native names and distinct regions",()=>{
 assert.deepEqual(["en-GB","en-US","es-ES","es-MX"].map(x=>targetDisplay(x).name),["English","English","Español","Español"]);
 assert.equal(new Set(["en-GB","en-US","es-ES","es-MX"].map(x=>targetDisplay(x).region)).size,4);
 assert.equal(targetDisplay("constructor").name,"constructor");
});
test("password must be at least twelve characters and match confirmation",()=>{
 assert.equal(validNewPassword("short","short"),false);
 assert.equal(validNewPassword("long-example-123","not matching"),false);
 assert.equal(validNewPassword("long-example-123","long-example-123"),true);
});
test("recovery marker cannot be reused for another account",()=>{
 assert.equal(recoverForUser("a","a"),true);
 assert.equal(recoverForUser("a","b"),false);
 assert.equal(recoverForUser("a",undefined),false);
});

import {startupDisposition} from "../src/lib/auth-flow.ts";
test("startup distinguishes missing session from temporary restore failure",()=>{const base={hasSession:false,previousSession:false,online:true};assert.equal(startupDisposition(base),"welcome");assert.equal(startupDisposition({...base,previousSession:true}),"retry");assert.equal(startupDisposition({...base,online:false}),"retry");assert.equal(startupDisposition({...base,error:{name:"AuthRetryableFetchError",status:503}}),"retry");assert.equal(startupDisposition({...base,previousSession:true,error:{code:"refresh_token_not_found"}}),"welcome");assert.equal(startupDisposition({...base,hasSession:true}),"session");});
