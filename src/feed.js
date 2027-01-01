const boardAPI="https://api.smartrecruiters.com/v1/companies/";
const boards=["Arhs","SopraSteria1","Devoteam"];
let vacancies=[],feedStatus="",feedQuery="",feedLanguage="",feedCompany="";
function plain(html){
  const el=document.createElement("template");
  el.innerHTML=String(html||"").replace(/<br\s*\/?>|<\/(p|li|div|h\d)>/gi,"\n");
  return el.content.textContent.trim();
}
async function publicData(url){
  const r=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
  if(!r.ok) throw Error(`Board returned ${r.status}`);
  return r.json();
}
function feedUI(){
  return `<section class="group stack"><div class="line"><h2>Luxembourg vacancies</h2>${action("live","Refresh listings","Search")}</div>
    <div class="filters">
      ${field("feedQuery","Role or keyword",feedQuery,"Analyst, cloud, Java...")}
      <label>Employer<select id="feedCompany"><option value="">All employers</option>${options(boards,feedCompany)}</select></label>
      <label>Posting language<select id="feedLanguage"><option value="">All languages</option>${options(["English","French","German"],feedLanguage)}</select></label>
    </div>
    <div class="line"><span id="feedStatus" role="status" class="sub small">${esc(feedStatus)}</span>${action("saveSearch","Save search","Save","link")}</div>
    <div id="savedQueries">${savedQueries()}</div><div id="feedRows"></div>
  </section>`;
}
function savedQueries(){
  return (state.searches||[]).map((q,i)=>`<span class="actions"><button type="button" class="link" data-query="${i}">${esc([q.term,q.company,q.language].filter(Boolean).join(" · "))}</button><button type="button" data-remove-query="${i}" title="Remove search" aria-label="Remove search" class="icon">${icon("X")}</button></span>`).join("");
}
function drawFeed(){
  if(!$("#feedRows")) return;
  const rows=vacancies.filter(j=>(!feedCompany||j.board===feedCompany)&&(!feedLanguage||j.language.startsWith(feedLanguage))
    && feedQuery.toLowerCase().split(/\s+/).every(t=>(j.role+" "+j.company).toLowerCase().includes(t)));
  $("#feedStatus").textContent=feedStatus+" · "+rows.length+" results";
  $("#feedRows").innerHTML=rows.map(j=>{
    const tracked=state.jobs.find(s=>canonicalURL(j.url)===canonicalURL(s.url));
    return `<div class="row wrap">${symbol("BriefcaseBusiness","blue")}${labelText(j.role,`${j.company} · ${j.language} · ${when(j.date)}`)}
      <div class="actions">${external(j.url,"Posting")}${tracked?route("pipeline/edit/"+tracked.id,tracked.stage,"Check"):`<button data-vacancy="${j.id}">${icon("ScanSearch")}Review job</button>`}</div></div>`;
  }).join("")||(!feedStatus.startsWith("Loading")?empty("No listings for these filters."):"");
}
let loading=false;
async function loadFeed(){
  if(loading) return;
  loading=true;
  feedStatus="Loading public postings";
  drawFeed();
  const results=await Promise.allSettled(boards.map(async board=>{
    const data=await publicData(boardAPI+board+"/postings?country=lu&limit=100");
    return data.content.filter(j=>/^\d+$/.test(j.id)&&j.location.country.toLowerCase()==="lu").map(j=>({
      board,id:j.id,company:j.company.name,role:j.name,date:j.releasedDate,language:j.language?.label||"Unspecified",
      url:`https://jobs.smartrecruiters.com/${encodeURIComponent(board)}/${j.id}`
    }));
  }));
  const failed=results.filter(r=>r.status==="rejected").length;
  if(failed<boards.length){
    const proof=evidence(state.profile);
    const relevance=j=>TERMS.filter(t=>contains(normalize(j.role),t)&&contains(proof,t)).length;
    vacancies=results.flatMap(r=>r.value||[]).sort((a,b)=>relevance(b)-relevance(a)||b.date.localeCompare(a.date));
  }
  feedStatus=failed===boards.length?"Live feed unavailable. Use the job board links below.":`SmartRecruiters · ${boards.length-failed}/${boards.length} boards · ${new Date().toLocaleTimeString()}`;
  loading=false;
  drawFeed();
}
async function extractPosting(value){
  const url=webURL(value);
  if(!url) throw Error("Enter a valid posting URL.");
  const u=new URL(url), parts=u.pathname.split("/").filter(Boolean);
  if(u.protocol!=="https:"||!parts[0]||!/^[a-z0-9_-]+$/i.test(parts[0])) throw Error("Unsupported posting. Paste its description instead.");
  const board=parts[0];
  let role,company,jd;
  if(u.hostname==="jobs.smartrecruiters.com"&&/^\d+(-|$)/.test(parts[1])){
    const j=await publicData(`${boardAPI}${board}/postings/${parts[1].split("-")[0]}`);
    if(j.active===false) throw Error("This posting is closed.");
    role=j.name;company=j.company.name;
    jd=Object.values(j.jobAd.sections).map(s=>[s.title,plain(s.text)].filter(Boolean).join("\n")).join("\n\n");
  } else if(["boards.greenhouse.io","job-boards.greenhouse.io"].includes(u.hostname)&&parts[1]==="jobs"&&/^\d+$/.test(parts[2])){
    const j=await publicData(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs/${parts[2]}`);
    role=j.title;company=j.company_name||board;
    jd=plain(plain(j.content));
  } else if(["jobs.lever.co","jobs.eu.lever.co"].includes(u.hostname)&&/^[\da-f-]{36}$/i.test(parts[1])){
    const j=await publicData(`https://${u.hostname.replace("jobs.","api.")}/v0/postings/${board}/${parts[1]}?mode=json`);
    role=j.text;company=board;
    jd=[j.descriptionPlain,...(j.lists||[]).map(s=>s.text+"\n"+plain(s.content)),j.additionalPlain].filter(Boolean).join("\n\n");
  } else throw Error("Automatic import supports SmartRecruiters, Greenhouse and Lever. Paste this description instead.");
  if(!jd?.trim()||!role) throw Error("No public description found. Paste the job text instead.");
  return {role,company,url,jd:jd.trim().slice(0,60000)};
}
async function importPosting(button,url,fromFeed){
  if(!url) return toast("Enter a posting URL first.");
  if((fromFeed?state.draft?.jd:$("#jd")?.value)&&!confirm("Replace the current job draft with this posting?")) return;
  button.disabled=true;
  const previous=button.innerHTML;
  button.textContent="Importing...";
  try {
    const data=await extractPosting(url);
    if(!button.isConnected) return;
    if(fromFeed){
      state.draft={...newJob(),...data};
      persist();
      go("jobMatch");
    } else if($("#url").value===url){
      for(const [k,v] of Object.entries(data)) $("#"+k).value=v;
      validateURL();
      $("#jd").dispatchEvent(new Event("input",{bubbles:true}));
      toast("Posting imported. Review the details.");
    }
  } catch(e){
    toast(e.name==="Error"?e.message:"Could not reach this board. Open the listing and paste its description.");
  } finally {button.disabled=false;button.innerHTML=previous}
}
