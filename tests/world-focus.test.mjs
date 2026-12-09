import test from "node:test";
import assert from "node:assert/strict";
import {validWorldFocus,readWorldFocus,rememberWorldFocus} from "../src/lib/world-focus.ts";
test("remember each world independently and reject unavailable or cross-world phases",()=>{
 const data=new Map();
 const original=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
 try{const route=[{id:"island.greet",state:"approved"},{id:"island.name",state:"available"},{id:"village.identity",state:"available"},{id:"village.profile",state:"locked"}];
 rememberWorldFocus("a:en-GB","island.name");rememberWorldFocus("a:en-GB","village.identity");
 assert.equal(readWorldFocus("a:en-GB","island",route),"island.name");
 assert.equal(readWorldFocus("a:en-GB","village",route),"village.identity");
 assert.equal(readWorldFocus("b:en-GB","island",route),undefined);
 assert.equal(validWorldFocus(route,"village","island.name"),undefined);
 rememberWorldFocus("a:en-GB","village.profile");
 assert.equal(readWorldFocus("a:en-GB","village",route),undefined);
 }finally{if(original)Object.defineProperty(globalThis,"localStorage",original);else delete globalThis.localStorage;}
});
