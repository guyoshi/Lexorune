import {defineConfig} from "vite";
import {execFileSync} from "node:child_process";
let build=process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA;
if(!build)try{build=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();}catch{}
export default defineConfig({define:{"import.meta.env.VITE_BUILD_ID":JSON.stringify(/^[a-f0-9]{7,64}$/i.test(build||"")?build:"dev")}});
