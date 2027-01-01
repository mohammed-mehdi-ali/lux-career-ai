const languages = {english:"english|anglais|englisch",french:"french|fran[cç]ais|französisch",german:"german|allemand|deutsch",luxembourgish:"luxembourgish|luxembourgeois|lëtzebuergesch",spanish:"spanish|espagnol",italian:"italian|italien",portuguese:"portuguese|portugais",dutch:"dutch|néerlandais"};
const levels = ["A1","A2","B1","B2","C1","C2"];
function asLanguage(text){
  for(const [name,pattern] of Object.entries(languages)) text=text.replace(new RegExp(`\\b(?:${pattern})\\b`,"ig"),name);
  return text;
}
function languageLevel(raw,term){
  const before = raw.match(new RegExp(`\\b([abc][12])\\s+(?:level\\s+)?${term}\\b`,"i"));
  const after = raw.match(new RegExp(`\\b${term}\\b\\s*(?:[:(-]|level|minimum|at least|\\s)*([abc][12])\\b`,"i"));
  return (after?.[1]||before?.[1]||"").toUpperCase();
}
function comparePosting(jd,p,documentText){
  const full = asLanguage(jd);
  const proof = normalize(asLanguage(documentText??buildResume({...p,name:"",contact:"",location:""})));
  const langText = asLanguage(documentText??p.languages);
  const vocabulary = new Map([...TERMS,...p.skills].map(t=>[normalize(t).trim(),t]));
  const rows = new Map();
  let section = "Mentioned";
  const preferred = /\b(nice to have|preferred|bonus|advantage|plus|desirable|optional|asset|atout|souhaité)\b/i;
  const required = /\b(must|required|essential|mandatory|requirements|qualifications|minimum|need to|obligatoire|exigences)\b/i;
  const priority = {Preferred:1,Mentioned:2,Required:3};
  for(const line of full.split(/\n|[.;]\s+|,\s*(?=preferred|optional|must|required|nice to have)/i)){
    if(!line.trim()) continue;
    const kind = preferred.test(line)?"Preferred":required.test(line)?"Required":null;
    if((line.length<50 && /:\s*$/.test(line)) || /^(qualifications|requirements|preferred|nice to have)$/i.test(line.trim())) section=kind||"Mentioned";
    const text = normalize(line);
    for(const [term,raw] of vocabulary){
      if(!term||!contains(text,term)||term==="go"&&!/\b(Go|GO)\b/.test(line)) continue;
      const group = kind||section;
      let hit = contains(proof,term);
      let label = prettyTerm(raw.toLowerCase());
      if(Object.hasOwn(languages,term)){
        const have = languageLevel(langText,term), need = languageLevel(line,term);
        if(need){
          label += ` ${need} (listed: ${have||"unverified"})`;
          hit = levels.indexOf(have)>=levels.indexOf(need);
        } else if(/\b(fluent|native|bilingual|courant)\b/i.test(line)){
          label+=" (fluency unverified)";
          hit = false;
        }
      }
      const prev = rows.get(term);
      if(!prev || priority[group]>priority[prev.group] || (priority[group]===priority[prev.group] && !hit))
        rows.set(term,{label,group,hit});
    }
  }
  const findings = [...rows.values()];
  const matched=findings.filter(r=>r.hit).map(r=>r.label);
  const missing=findings.filter(r=>!r.hit).map(r=>r.label);
  return {matched,missing,findings};
}
function weighted(report){
  let total=0,hits=0;
  for(const row of report?.findings||[]){
    const weight=row.group==="Required"?3:row.group==="Preferred"?1:2;
    total+=weight;
    if(row.hit) hits+=weight;
  }
  return total?Math.round(100*hits/total):null;
}
function canonicalURL(value){
  if(!webURL(value)) return "";
  const u=new URL(webURL(value));
  for(const key of [...u.searchParams.keys()]) if(/^utm_|^(trk|ref|source|oga|trackingId)$/i.test(key)) u.searchParams.delete(key);
  if(u.hostname==="jobs.smartrecruiters.com") u.pathname=u.pathname.replace(/(\/\d+)-.*/,"$1").toLowerCase();
  u.searchParams.sort();
  return u.hostname.replace(/^www\./,"")+u.pathname.replace(/\/$/,"")+u.search;
}
function duplicate(data,prev){
  const url=canonicalURL(data.url);
  const existing=state.jobs.find(j=>j!==prev && (url && url===canonicalURL(j.url) ||
    data.company && data.role && normalize(j.company)===normalize(data.company) && normalize(j.role)===normalize(data.role)));
  return existing && !confirm(`${jobName(existing)} is already ${existing.stage}. Save another entry anyway?`);
}
function archive(job,type,text){
  job.history = [{type,text,at:now()},...(job.history||[])].slice(0,35);
}
function revision(job,key){
  const list=(job?.history||[]).map((h,i)=>({...h,i})).filter(h=>h.type===key);
  if(!list.length) return "";
  return `<details><summary>Version history (${list.length})</summary>${list.map(h=>`<div class="row"><span class="grow">${esc(new Date(h.at).toLocaleString())}</span><button type="button" data-revision="${h.i}">Compare</button></div>`).join("")}<div id="compare"></div></details>`;
}
function checks(p){
  const items=[];
  if(!p.contact.includes("@")) items.push("Add a contact email.");
  if(!p.skills.length) items.push("List your relevant technical skills.");
  if(!p.experience.length) items.push("Add experience or project roles with dates.");
  if(!p.languages) items.push("Include your working languages and levels.");
  for(const e of p.experience){
    if(!e.dates||/confirm|unknown|tbd/i.test(e.dates)) items.push(`Verify dates for ${e.title}.`);
    if(!e.bullets.length) items.push(`Add an example of your work as ${e.title}.`);
    else if(!e.bullets.some(s=>/\d/.test(s))) items.push(`${e.title}: include a measurable result if you can verify it.`);
  }
  return items;
}
function postingReview(job){
  const report=job.report;
  const constraints=job.jd.split(/\n|[.!?]\s+/).filter(t=>/sponsor|permit|authori[zs]ation|visa|permis|years? of|ans d['’]|[0-9]\+? years|senior|salary|€|EUR\b/i.test(t)).slice(0,5);
  const groups=["Required","Preferred","Mentioned"].map(group=>{
    const rows=(report.findings||[]).filter(r=>r.group===group);
    if(!rows.length) return "";
    return `<div><h3>${group} · ${rows.filter(r=>r.hit).length}/${rows.length}</h3><div class="actions">${rows.map(r=>`<span class="chip ${r.hit?"good":"gap"}">${esc(r.label)}</span>`).join("")}</div></div>`;
  }).join("");
  return `${groups||`<div class="grid"><div>Matched${chips(report.matched,"good")}</div><div>Missing${chips(report.missing,"gap")}</div></div>`}
    ${constraints.length?`<details open><summary>Experience, salary and work conditions</summary><ul>${constraints.map(t=>`<li>${esc(t.slice(0,400))}</li>`).join("")}</ul></details>`:""}
    <div class="actions">${external("https://www.google.com/search?q="+encodeURIComponent((job.company||job.role)+" Luxembourg careers news"),"Company research")}
    ${external(linkedIn(job.company+" "+job.role),"Related jobs")}
    ${external(LUX_RESOURCES[7][2],"Work permit")}</div>`;
}
function resumeComparison(){
  const el=$("#resumeComparison");
  if(!el) return;
  const job=currentDocument().job;
  const edited=comparePosting(job.jd,state.profile,$("#docText").value);
  const issues=[];
  if(!/@/.test($("#docText").value)) issues.push("Missing email");
  if(/\t|\|.+\|.+\|/.test($("#docText").value)) issues.push("Check multi-column lines");
  if(/\b(\w+)\s+\1\b/i.test($("#docText").value)) issues.push("Check repeated words");
  el.textContent=`Master ${score(comparePosting(job.jd,state.profile))} · Edited resume ${score(edited)} · ${$("#docText").value.trim().split(/\s+/).length} words`+(issues.length?" · "+issues.join(" · "):"");
}
