import {nativeCoverageReport} from "../src/lib/native-media-coverage.ts";
const report=nativeCoverageReport(process.argv.includes("--world")?process.argv[process.argv.indexOf("--world")+1]:"island");
const phase=process.argv.includes("--phase")?process.argv[process.argv.indexOf("--phase")+1]:null;
const rows=report.rows.filter(r=>(!phase||r.phase===phase)&&(!process.argv.includes("--missing")||!r.approved));
console.log(JSON.stringify({...report,rows},null,2));
