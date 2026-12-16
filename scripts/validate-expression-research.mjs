import {auditDiscoveries,worlds} from "./world-discoveries.mjs";
import {readExpressionResearch} from "./expression-research.mjs";
const args=process.argv.slice(2),i=args.indexOf("--world"),world=i>=0?args[i+1]:null;
if(!world||!/^[a-z][a-z0-9-]*$/.test(world)){console.error("Usage: npm run validate:expressions -- --world <id>");process.exit(1);}
const report=readExpressionResearch(world);
if (worlds.some(w => w.id === world)) {
  report.pending.push(...auditDiscoveries(world));
}
for(const message of report.errors)console.error("ERROR",message);
for(const message of report.pending)console.log("PENDING",message);
console.log(world+": "+report.errors.length+" structural errors, "+report.pending.length+" unresolved checks");
if(report.errors.length||report.pending.length)process.exitCode=1;
