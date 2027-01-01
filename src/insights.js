const eventsFor=j=>j.events||[{stage:j.stage,at:j.updated}];
const reached=(j,stage)=>j.stage===stage || eventsFor(j).some(e=>e.stage===stage);
function reminders(){
  const all=[];
  for(const j of state.jobs.filter(j=>!["Rejected","Offer"].includes(j.stage))){
    for(const [key,label] of [["interview","Interview"],["followup","Follow-up"],["deadline","Deadline"]]){
      if(!j[key] || key==="deadline"&&j.stage!=="Saved" || key==="interview"&&j.stage!=="Interview") continue;
      const date=new Date(j[key].length===10?j[key]+"T09:00":j[key]);
      if(!Number.isNaN(date.getTime())) all.push({date,label,j,key});
    }
  }
  return all.sort((a,b)=>a.date-b.date);
}
function agenda(limit){
  const items=reminders();
  return section("Schedule",items.slice(0,limit).map(({date,label,j})=>{
    const overdue=date<Date.now();
    return `<a class="row" href="#pipeline/edit/${j.id}">${symbol("CalendarDays",overdue?"gold":"blue")}${labelText(jobName(j),`${label} · ${date.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"})}`)}
      ${overdue?'<span class="chip gold">Past due</span>':""}${icon("ChevronRight")}</a>`;
  }).join("")||empty("No deadlines or interviews scheduled.",route("pipeline","Applications","BriefcaseBusiness","link")),
    items.length?action("calendar","Export calendar","Download","link"):"");
}
function exportCalendar(){
  const utc=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,"");
  const calendar=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Lux Career AI//Agenda//EN"];
  for(const {date,label,j,key} of reminders()){
    const name=jobName(j).replace(/([\\;,])/g,"\\$1").replace(/[\n\r]/g," ");
    calendar.push("BEGIN:VEVENT",`UID:${j.id}-${key}@lux-career.local`,`DTSTAMP:${utc(new Date())}`,`DTSTART:${utc(date)}`,
      `DTEND:${utc(new Date(date.getTime()+(key==="interview"?60:15)*60000))}`,`SUMMARY:${label}: ${name}`,
      "BEGIN:VALARM","TRIGGER:-PT30M","ACTION:DISPLAY",`DESCRIPTION:${label}`,"END:VALARM","END:VEVENT");
  }
  download([...calendar,"END:VCALENDAR",""].join("\r\n"),"career-agenda.ics","text/calendar");
}
function jobsCSV(){
  const safe=value=>{
    const s=String(value??"").replace(/"/g,'""');
    return '"'+(/^[\s]*[-+=@]/.test(s)?"'":"")+s+'"';
  };
  const columns=["company","role","stage","url","sector","salary","deadline","interview","followup","notes"];
  const rows=state.jobs.map(j=>[...columns.map(k=>j[k]),score(j.report)]);
  download([[...columns,"Match"],...rows].map(row=>row.map(safe).join(",")).join("\r\n"),"applications.csv","text/csv");
}
function analytics(){
  const jobs=state.jobs.filter(j=>j.stage!=="Saved");
  const n=jobs.length;
  const interviewed=jobs.filter(j=>reached(j,"Interview")||reached(j,"Offer"));
  const offered=jobs.filter(j=>reached(j,"Offer"));
  const answered=jobs.filter(j=>["Interview","Offer","Rejected"].some(s=>reached(j,s)));
  const rate=count=>n?Math.round(count*100/n)+"%":"N/A";
  const reviews=analyses().filter(j=>!j.outdated&&j.report.at>=state.profileUpdated);
  const scores=reviews.map(j=>parseInt(score(j.report))).filter(Number.isFinite);
  const salaries=state.jobs.map(j=>Number(j.salary)).filter(v=>v>0);
  const average=a=>Math.round(a.reduce((s,v)=>s+v,0)/a.length);
  const gaps=new Map(),companies=new Map(),variants=new Map();
  for(const job of reviews) for(const gap of job.report.missing) gaps.set(gap,(gaps.get(gap)||0)+1);
  for(const j of jobs){
    const company=j.company||"Unspecified";
    companies.set(company,(companies.get(company)||0)+1);
    const v=j.variant||"Not recorded";
    const count=variants.get(v)||[0,0];
    count[0]++;if(interviewed.includes(j)) count[1]++;
    variants.set(v,count);
  }
  const stat=(title,value,sub)=>`<div class="metric"><span>${title}</span><b class="wide">${value}</b><small>${sub}</small></div>`;
  const sorted=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,8);
  const bars=(m,total)=>sorted(m).map(([k,v])=>`<div class="row"><div class="grow">${esc(k)}<progress value="${v}" max="${total}"></progress></div><b>${v}</b></div>`).join("");
  const focus=sorted(gaps)[0]?.[0];
  return heading("Analytics",`${n} submitted · ${state.jobs.length-n} saved`,action("csv","Export CSV","Download"))+
    `<div class="stack"><div class="metrics">
      ${stat("Response rate",rate(answered.length),`${answered.length} interview, offer or rejection outcomes`)}
      ${stat("Interview rate",rate(interviewed.length),`${interviewed.length} interviews or offers`)}
      ${stat("Offer rate",rate(offered.length),`${offered.length} offers`)}
    </div><div class="grid">
      ${section("Most frequent gaps",bars(gaps,reviews.length)||empty("No gaps in current reports.",newMatch))}
      ${section("Companies",bars(companies,n)||empty("No submissions recorded."))}
      ${section("Resume performance",[...variants].map(([name,[count,hits]])=>`<div class="row">${labelText(name,`${hits} interviews or offers / ${count} submissions`)}</div>`).join("")||empty("No resume outcomes yet."))}
      ${section("Benchmarks",`<p>Average match: <strong>${scores.length?average(scores)+"%":"N/A"}</strong> · ${scores.length} current reports</p>
        <p>Mean listed salary: <strong>${salaries.length?average(salaries).toLocaleString("en-GB")+" EUR/year":"N/A"}</strong> · ${salaries.length} entries</p>`)}
    </div>
    ${focus?section("Learning plan",`<h3>${esc(focus)}</h3><ol><li>Compare the requirements across matching vacancies.</li><li>Build a small example and document a measurable outcome.</li><li>Revisit your resume when you have evidence.</li></ol><div class="actions">
      ${external("https://learn.microsoft.com/en-us/training/browse/?terms="+encodeURIComponent(focus),"Training")}
      ${external("https://learn.microsoft.com/en-us/credentials/browse/?terms="+encodeURIComponent(focus),"Credentials")}</div>`):""}
    ${agenda()}</div>`;
}
function assistantPanel(job){
  return `<details><summary>Application assistant</summary><div class="stack">
    <div class="actions">${external(job.url,"Open employer listing","btn primary")}${action("details","Application details","Copy")}</div>
    ${area("question","Screening or interview question",job.question||"",3,"What makes you a good fit?")}
    ${area("answer","Your practice answer",job.practice||"",4)}
    <div class="actions">${action("practice","Save practice answer","Save")}${action("coach","Local AI feedback","ScanSearch")}${action("mock","Mock interview","BriefcaseBusiness")}</div>
    <div class="actions">${["Reviewed resume","Reviewed letter","Checked requirements"].map((item,i)=>`<label class="flex"><input type="checkbox" data-check="${i}" ${job.checks?.[i]?"checked":""}>${item}</label>`).join("")}</div>
    ${job.stage==="Saved"?`<div>${action("submitted","Mark as applied","Check","primary")}</div>`:""}
    </div></details>`;
}
function applyDetails(){
  const j=currentDocument().job,p=state.profile;
  fileDialog("Application details",[[p.name,"Name"],[p.contact,"Contact"],[p.location,"Location"],[p.languages,"Languages"],[j.availability,"Availability"],[j.workStatus,"Work status"]].filter(([v])=>v).map(([v,k])=>`<div class="row">${labelText(k,v)}<button data-clip="${esc(v)}">${icon("Copy")}Copy</button></div>`).join(""));
}
