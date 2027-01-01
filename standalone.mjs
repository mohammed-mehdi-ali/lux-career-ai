// Generate a private, file:// build outside the public directory.
import {readFile, writeFile} from "node:fs/promises";
import {resolve,relative} from "node:path";
const [, , source, target] = process.argv;
if (!source || !target || !relative(process.cwd(),resolve(target)).startsWith("../"))
  throw Error("Provide an original dashboard and a new output file outside the repository.");
const original=await readFile(source,"utf8");
const start=original.indexOf("const PROFILE = {");
const end=original.indexOf("const LUX_RESOURCES =",start);
if(start<0 || end<0) throw Error("Original profile not found");
const profile=original.slice(start,end).trim();
if(!profile.endsWith("};") || profile.includes("<")) throw Error("Unexpected profile format");
const html=await readFile("docs/index.html","utf8");
const css=await readFile("docs/style.css","utf8");
const app=await readFile("docs/app.js","utf8");
const lib=async path=>(await readFile("docs/"+path)).toString("base64");
const script=`"use strict";
${profile}
window.localResumeProfile=PROFILE;
const makeModule=s=>URL.createObjectURL(new Blob([Uint8Array.from(atob(s),x=>x.charCodeAt(0))],{type:"text/javascript"}));
window.pdfLocal={reader:makeModule("${await lib("pdf.min.mjs")}"),worker:makeModule("${await lib("pdf.worker.min.mjs")}")};
${app}`;
const page=html.replace('<link rel="stylesheet" href="./style.css">',()=>"<style>"+css+"</style>")
  .replace('<script src="./app.js"></script>',()=>"<script>"+script.replace(/<\/script/gi,"<\\/script")+"</script>");
await writeFile(target,page,{flag:"wx",mode:0o600});
