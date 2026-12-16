// Offline, read-only authoring audit. Do not trust local approval claims.
import {readFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
import {lessonManifestRegistry,reportRegisteredLesson} from "../src/lib/lesson-manifests.ts";
import {validateLessonManifest} from "../src/lib/lesson-authoring.ts";
import {auditDiscoveries} from "./world-discoveries.mjs";
import {readExpressionResearch} from "./expression-research.mjs";
import {exerciseTemplates} from "../src/lib/exercise-library.ts";
const args=process.argv.slice(2),strict=args.includes("--strict"),json=args.includes("--json"),exportManifest=args.includes("--manifest");
const fileAt=args.indexOf("--file");
if(fileAt>=0&&!args[fileAt+1])throw Error("--file requires a JSON path");
const results=fileAt>=0?(()=>{const manifest=JSON.parse(readFileSync(resolve(args[fileAt+1]),"utf8"));return (Array.isArray(manifest)?manifest:[manifest]).map(manifest=>{const registered=lessonManifestRegistry.find(x=>x.id===manifest?.lessonId);return {manifest,report:validateLessonManifest(manifest,registered?registered.context():{templates:exerciseTemplates})};});})():lessonManifestRegistry.map(x=>reportRegisteredLesson(x.id));
if(!results.length)throw Error("empty manifest file");
if(new Set(results.map(x=>x.manifest?.lessonId)).size!==results.length)throw Error("duplicate lesson registry");
for(const r of results){for(const source of Array.isArray(r.manifest?.sources)?r.manifest.sources:[]){if(typeof source==="string"&&!/^https?:/.test(source)&&!existsSync(resolve(source.split("#")[0]))){r.report.errors.push({severity:"error",code:"evidenceRef",path:"sources."+source});r.report.structurallyValid=false;r.report.readyForReview=false;}}}
// All newly authored worlds after the Island baseline require their own research.
const worlds=JSON.parse(readFileSync(resolve("curriculum/worlds/catalog.json"),"utf8")).worlds;
const researchCache=new Map();
for(const r of results){const world=worlds.find(w=>w.id!=="island"&&typeof r.manifest?.lessonId==="string"&&r.manifest.lessonId.startsWith(w.id+"."));
 if(!world)continue;
 if(!researchCache.has(world.id)){
   const audit=readExpressionResearch(world.id);
   audit.pending.push(...auditDiscoveries(world.id));
   researchCache.set(world.id,audit);
 }
 const research=researchCache.get(world.id);
 for(const note of research.errors){r.report.errors.push({severity:"error",code:"evidenceRef",path:"expressionResearch."+note});r.report.structurallyValid=false;}
 for(const note of research.pending)r.report.blockers.push({severity:"blocker",code:"evidence",path:"expressionResearch."+note});
 if(research.errors.length||research.pending.length)r.report.readyForReview=false;
}
if(json||exportManifest)console.log(JSON.stringify(exportManifest?results.map(x=>x.manifest):results.map(x=>({lesson:x.manifest?.lessonId,revision:x.manifest?.revision,report:x.report})),null,2));
else for(const {manifest,report} of results){
 console.log(manifest?.lessonId+" · "+manifest?.revision+": "+report.errors.length+" structural errors, "+report.blockers.length+" unresolved checks");
 for(const i of report.errors)console.error("ERROR",i.code,i.path);
 const counts={};for(const i of report.blockers)counts[i.code]=(counts[i.code]??0)+1;
 for(const [code,n] of Object.entries(counts))console.log("PENDING",code,n);
}
if(results.some(x=>!x.report.structurallyValid||(strict||x.manifest?.state==="ready-for-review")&&!x.report.readyForReview))process.exitCode=1;
