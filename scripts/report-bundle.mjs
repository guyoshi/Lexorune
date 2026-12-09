// Sizes are compiled static JS/CSS only, not actual transfer or device timing.
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {gzipSync} from "node:zlib";
import assert from "node:assert/strict";
const dir=resolve(process.argv[2]??"dist"),manifest=JSON.parse(readFileSync(resolve(dir,".vite/manifest.json"),"utf8"));
const entry=manifest["index.html"]??Object.values(manifest).find(x=>x.isEntry);
assert.ok(entry,"entry missing");
const files=new Set(),visited=new Set();
function visit(chunk){
 if(!chunk||visited.has(chunk.file))return;visited.add(chunk.file);files.add(chunk.file);
 for(const css of chunk.css??[])files.add(css);
 for(const id of chunk.imports??[])visit(manifest[id]);
}
visit(entry);
const size=paths=>[...paths].reduce((r,file)=>{const bytes=readFileSync(resolve(dir,file));return {raw:r.raw+bytes.length,gzip:r.gzip+gzipSync(bytes).length};},{raw:0,gzip:0});
console.log("INITIAL_STATIC_BUNDLE "+JSON.stringify({initial:size(files),js:size([...files].filter(f=>f.endsWith(".js"))),files:[...files]}));
if(process.argv.includes("--check-isolation"))for(const source of ["src/Studio.tsx","src/AudioAdmin.tsx"]){
 const chunk=manifest[source];assert.ok(chunk?.isDynamicEntry,source+" must be a dynamic entry");
 assert.ok(!files.has(chunk.file),source+" must not be in the initial static dependency graph");
 console.log("DEFERRED "+source+" "+JSON.stringify(size([chunk.file])));
}
