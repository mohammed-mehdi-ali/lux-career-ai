import {build} from "esbuild";
import {readFile,writeFile,mkdir,copyFile,readdir} from "node:fs/promises";
const js = [];
for(const part of ["app","matchLogic","feed","files","insights","extras"])
  js.push(await readFile("src/"+part+".js","utf8"));
const source=js.shift();
// Keep a single private module scope so all views share the same state and event handlers.
const contents=source.replace("initializeExtras();",()=>js.join("\n")+"\ninitializeExtras();");
await mkdir("docs",{recursive:true});
await build({stdin:{contents,resolveDir:process.cwd(),loader:"js"},bundle:true,format:"iife",platform:"browser",target:"es2022",minify:true,external:["./pdf.min.mjs"],loader:{".ttf":"base64"},outfile:"docs/app.js",legalComments:"linked"});
await copyFile("src/shell.html","docs/index.html");
await copyFile("src/style.css","docs/style.css");
for(const file of ["pdf.min.mjs","pdf.worker.min.mjs"])
  await copyFile("node_modules/pdfjs-dist/legacy/build/"+file,"docs/"+file);
await writeFile("docs/.nojekyll","");
let notices="";
const lock=JSON.parse(await readFile("package-lock.json"));
for(const [path,pkg] of Object.entries(lock.packages)){
  if(!path || pkg.dev || pkg.optional) continue;
  const license=(await readdir(path)).find(name=>/^licen[cs]e(\.md|\.txt)?$/i.test(name));
  if(license) notices+="\n"+path.slice(13)+" "+pkg.version+"\n"+await readFile(path+"/"+license,"utf8")+"\n";
}
await writeFile("docs/NOTICES.txt",notices+source.slice(source.indexOf("/* Lucide icons"),source.indexOf("const icons =")));
