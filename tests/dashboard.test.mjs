import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";

const source=await readFile("src/app.js","utf8");
const logic=await readFile("src/matchLogic.js","utf8");
const app=source.slice(source.indexOf("const PROFILE="),source.indexOf("const icon ="));
const api=runInNewContext(app+"\n"+logic+"\n({PROFILE,comparePosting,score,webURL,canonicalURL,archive})",{
  location:{protocol:"https:"},document:{addEventListener(){}},window:{addEventListener(){}},URL
});
const applicant={...api.PROFILE,skills:["Python","SQL"],languages:"French A1, English C2"};
test("Required proficiency and preference weighting",()=>{
  const report=api.comparePosting("Required: French C1, Python and SQL. Preferred: Kubernetes.",applicant);
  assert.equal(api.score(report),"60%");
  assert.match(report.missing.join(),/French C1/);
  assert.equal(api.score(api.comparePosting("English C2",applicant)),"100%");
});
test("No matches extracted from partial words",()=>{
  assert.equal(api.score(api.comparePosting("Digital Associate",applicant)),"N/A");
});
test("Unsafe URLs rejected and duplicate tracking parameters removed",()=>{
  assert.equal(api.webURL("javascript:alert(1)"),"");
  assert.equal(api.webURL("https://user:pass@example.org"),"");
  assert.equal(api.canonicalURL("https://example.org/a?utm_source=x"),api.canonicalURL("example.org/a"));
});
test("Bounded revision history keeps recent edits",()=>{
  const job={};
  for(let n=0;n<40;n++) api.archive(job,"resume",String(n));
  assert.equal(job.history.length,35);
  assert.equal(job.history[0].text,"39");
});
test("Web dashboard starts with no profile or contact",()=>{
  assert.equal(api.PROFILE.name,"");
  assert.equal(api.PROFILE.contact,"");
  assert.equal(api.PROFILE.experience.length,0);
});
