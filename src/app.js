import {PDFDocument,rgb} from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import * as Word from "docx";
import JSZip from "jszip";
import fontData from "dejavu-fonts-ttf/ttf/DejaVuSans.ttf";
const PROFILE={name:"",location:"",contact:"",summaryFacts:[],experience:[],skills:[],education:[],languages:"",projects:[],certifications:[]};
const LUX_RESOURCES = [
  ["ADEM", "Register, access public support, and use the JobBoard if eligible.", "https://adem.public.lu/en.html"],
  ["ADEM JobBoard", "Registered jobseekers can access offers and publish a candidate profile.", "https://adem.public.lu/en/jobboard.html"],
  ["Work in Luxembourg", "Sector-focused platform for IT, finance, business services, research, engineering, and more.", "https://workinluxembourg.com/get-started/job-search"],
  ["Moovijob", "Commercial Luxembourg jobs, recruiter visibility, and job fairs.", "https://en.moovijob.com/job-offers/jobs-luxembourg"],
  ["EURES Luxembourg", "EU living and working guidance plus cross-border job-search information.", "https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-luxembourg_en"],
  ["Jobs.lu", "Large private job board for Luxembourg roles.", "https://en.jobs.lu/"],
  ["LinkedIn Luxembourg", "Saved searches, recruiters, and direct networking.", "https://www.linkedin.com/jobs/search/?location=Luxembourg"],
  ["Guichet work permit", "Official work authorization information for non-EU salaried workers.", "https://guichet.public.lu/en/citoyens/immigration/vivre/non-luxembourg/immigration/pays-tiers/salarie/salarie-pays-tiers.html"],
  ["GovJobs", "Public-sector opportunities; check language and eligibility requirements carefully.", "https://govjobs.public.lu/fr.html"]
];

const TERMS = [
  "python","sql","java","bash","shell","linux","excel","power bi","tableau","dashboard","reporting",
  "data analysis","analytics","data pipeline","etl","pandas","numpy","machine learning","ml","scikit-learn",
  "fastapi","api","rest","docker","git","ci/cd","azure","aws","cloud","cloud security","iam",
  "cybersecurity","cyber security","security monitoring","incident response","vulnerability assessment",
  "risk","governance","compliance","dora","gdpr","iso 27001","nist","soc","siem","splunk","sentinel",
  "threat intelligence","automation","process documentation","change management","stakeholder",
  "banking","finance","financial services","consulting","audit","research","university","it support",
  "english","french","german","luxembourgish","spanish","dutch","italian","portuguese",
  "javascript","typescript","react","node.js","c++","c#","ruby","go","kubernetes","terraform","gcp",
  "postgresql","mysql","oracle","spark","jira","scrum","agile","itil","sap","windows","networking",
  "devops","troubleshooting","data science","nlp","llm","prompt engineering","project management",
  "data visualization","pytorch","tensorflow","r","sas","access management","vba","kpi","security+","ccsp"
];

function esc(value){
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  }[char]));
}


/* Lucide icons
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const icons = {
  Check:'<path d="M20 6 9 17l-5-5"/>',
  LayoutDashboard:'<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  FileUser:'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M16 22a4 4 0 0 0-8 0"/><circle cx="12" cy="15" r="3"/>',
  Files:'<path d="M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"/><path d="M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z"/><path d="M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1"/>',
  Mail:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  Search:'<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  ScanSearch:'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/>',
  ChartNoAxesCombined:'<path d="M12 16v5"/><path d="M16 14v7"/><path d="M20 10v11"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18v3"/><path d="M8 14v7"/>',
  BriefcaseBusiness:'<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  CalendarDays:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
  FolderOpen:'<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  Settings:'<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
  Menu:'<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
  X:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  ArrowUpRight:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  ArrowRight:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  ExternalLink:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  FileText:'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  Pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  Plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',
  Save:'<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  Download:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  Printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  Copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  Trash2:'<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  Upload:'<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
  ChevronRight:'<path d="m9 18 6-6-6-6"/>',
  Clock3:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',
  Phone:'<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  Globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  Target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  Database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>'
};
const pages = {
  dashboard:["Dashboard","LayoutDashboard"], profileDetails:["Master Resume","FileUser"],
  versions:["Resume Versions","Files"], applicationPackage:["Cover Letters","Mail"],
  resources:["Job Search","Search"], jobMatch:["Job Match","ScanSearch"],
  results:["ATS Score","ChartNoAxesCombined"], pipeline:["Applications","BriefcaseBusiness"],
  interviews:["Interviews","CalendarDays"], documents:["Documents","FolderOpen"], analytics:["Analytics","ChartNoAxesCombined"], settings:["Settings","Settings"]
};
const stages = ["Saved","Applied","Interview","Offer","Rejected"];
const colors = ["#7899ae","#3483d6","#d79934","#18ac69","#d47d7d"];
const sectors = ["IT / Cybersecurity","Banking / Finance","Consulting / Audit","Data / Analytics","EU institutions / Public","Research / University","Other"];
const statuses = ["Authorization to be confirmed","Luxembourg resident - authorization to be confirmed","EU/EEA citizen","Non-EU student/resident - confirm working rights","Need employer sponsorship / permit","Authorized to work in Luxembourg"];
const docNames = {resume:"Resume",cover:"Cover letter",email:"Recruiter email",linkedin:"LinkedIn note",followup:"Follow-up",interview:"Interview prep",sprint:"7-day plan"};
const templates = {
  banking:["Banking & IT","Cyber analyst","banking metrics excel power bi incident change management finance sql"],
  soc:["Security operations","SOC analyst","security monitoring incident response cybersecurity vulnerability assessment"],
  cloud:["Cloud security","Cloud security analyst","cloud security cloud azure aws IAM governance"]
};
const $ = selector => document.querySelector(selector);
const fieldsOf = form => Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
const lines = text => text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
const key = location.protocol==="file:"?"lux-career.workspace.v1":"lux-career-ai.workspace.v1";
const defaults = {sector:sectors[0],workStatus:statuses[0],availability:""};
let state = {version:1,profile:location.protocol==="file:"&&window.localResumeProfile||PROFILE,settings:defaults,jobs:[],versions:{},draft:null,profileUpdated:""};
let readOnly = false;
let page, record, tab, toastTimer, draftTimer;
const now = () => new Date().toISOString();
const when = date => new Date(date).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
function toast(message){
  clearTimeout(toastTimer);
  $("#toast").textContent = message;
  toastTimer = setTimeout(()=>$("#toast").textContent="",3500);
}
function warning(message){
  $("#storage").innerHTML = icon(message?"Clock3":"Database")+(message?"Session only":"Local storage");
  $("#notice").textContent = message;
}
function persist(message){
  clearTimeout(draftTimer);
  draftTimer = null;
  if(!readOnly){
    try {
      localStorage.setItem(key,JSON.stringify(state));
      warning("");
      if(message) toast(message);
      return;
    } catch {
      warning("Browser storage unavailable or full. Changes are temporary. Export a backup in Settings.");
    }
  }
  if(message) toast("Updated for this session only.");
}
function webURL(value){
  let raw = String(value||"").trim();
  if(!raw || /[\u0000-\u001f\\]/.test(raw)) return "";
  if(!/^https?:\/\//i.test(raw)){
    if(/^[a-z][a-z0-9+.-]*:/i.test(raw) || /^[/?#]/.test(raw)) return "";
    raw = "https://"+raw;
  }
  try {
    const url = new URL(raw);
    if(url.username || url.password || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(url.hostname)) return "";
    return url.href;
  } catch {return ""}
}
function validWorkspace(data){
  const strings = (o,keys)=>o && keys.every(k=>typeof o[k]==="string");
  const list = a=>Array.isArray(a) && a.every(s=>typeof s==="string");
  const prefs = o=>strings(o,Object.keys(defaults)) && sectors.includes(o.sector) && statuses.includes(o.workStatus);
  const post = o=>prefs(o) && strings(o,["company","role","url","jd"]);
  const p = data?.profile;
  return data?.version===1 && strings(data,["profileUpdated"]) && prefs(data.settings)
    && strings(p,["name","location","contact","languages"]) && extraValid(data)
    && ["summaryFacts","education","skills","certifications","projects"].every(k=>list(p[k]))
    && Array.isArray(p.experience) && p.experience.every(e=>strings(e,["org","title","dates"]) && list(e.bullets))
    && (data.draft===null || post(data.draft))
    && data.versions && !Array.isArray(data.versions) && typeof data.versions==="object"
    && Object.entries(data.versions).every(([k,v])=>Object.hasOwn(templates,k) && typeof v==="string")
    && Array.isArray(data.jobs) && new Set(data.jobs.map(j=>j.id)).size===data.jobs.length
    && data.jobs.every(j=>post(j) && strings(j,["id","stage","notes","interview","followup","updated"])
      && /^[a-z0-9-]{1,60}$/.test(j.id) && stages.includes(j.stage) && (!j.url || webURL(j.url))
      && (j.report===null || (list(j.report.matched) && list(j.report.missing) && list(j.report.risks)
        && strings(j.report,["at"]) && strings(j.docs,Object.keys(docNames)))));
}
function loadWorkspace(){
  try {
    const raw = localStorage.getItem(key);
    if(raw){
      const parsed = JSON.parse(raw);
      if(!validWorkspace(parsed)) throw Error();
      state = parsed;
    }
    warning("");
  } catch {
    readOnly = true;
    warning("Saved data could not be opened. Changes are temporary. Backups are available in Settings.");
  }
}

// Count whole terms in the actual resume text, never in the role, contact details or internal tags.
function normalize(text){
  return " "+text.toLowerCase().replace(/node\.js/g,"nodejs").replace(/[^a-z0-9+#]+/g," ")
    .replace(/\bcyber security\b/g,"cybersecurity").replace(/\bml\b/g,"machine learning")
    .replace(/\b(dashboard|pipeline|stakeholder|api|llm|kpi)s\b/g,"$1").trim()+" ";
}
function contains(text,term){
  return text.includes(normalize(term));
}
function prettyTerm(term){
  const upper = ["sql","ci/cd","iam","dora","gdpr","nist","soc","siem","api","rest","iso 27001","etl","aws","gcp","llm","kpi","vba","sas","ccsp","nlp","sap","itil"];
  const names = {"it support":"IT support","power bi":"Power BI","fastapi":"FastAPI","scikit-learn":"scikit-learn","javascript":"JavaScript","typescript":"TypeScript","node.js":"Node.js","postgresql":"PostgreSQL","mysql":"MySQL","devops":"DevOps","numpy":"NumPy"};
  return upper.includes(term)?term.toUpperCase():names[term] || term.replace(/\b\w/g,char=>char.toUpperCase());
}
const bullets = a=>a.map(s=>`- ${s}`).join("\n");
const joined = (...items)=>items.filter(Boolean).join(" | ");
const paragraphs = (...blocks)=>blocks.filter(Boolean).join("\n\n");
const expText = e=>[joined(e.title,e.org,e.dates),bullets(e.bullets)].filter(Boolean).join("\n");
function evidence(p){
  return normalize([...p.summaryFacts,...p.skills,...p.education,...p.projects,...p.certifications,
    ...p.experience.map(expText),p.languages].join("\n"));
}
function ranked(p,posting){
  const text = normalize(posting);
  const terms = TERMS.filter(t=>contains(text,t));
  const relevance = s=>terms.filter(t=>contains(normalize(s),t)).length;
  const skills = [...p.skills].sort((a,b)=>relevance(b)-relevance(a));
  const experience = [...p.experience].sort((a,b)=>relevance(expText(b))-relevance(expText(a)));
  return {...p,skills,experience};
}
function buildResume(p,job={}){
  const section = (name,content)=>content && `${name}\n${content}`;
  return paragraphs([p.name,joined(p.location,p.contact),job.role && "Target role: "+job.role,
    job.workStatus,job.availability].filter(Boolean).join("\n"),
    section("PROFESSIONAL SUMMARY",p.summaryFacts.join("\n")),
    section("CORE SKILLS",p.skills.join(", ")),
    section("PROFESSIONAL EXPERIENCE",p.experience.map(expText).join("\n\n")),
    section("PROJECTS",bullets(p.projects)),section("EDUCATION",bullets(p.education)),
    section("CERTIFICATIONS",bullets(p.certifications)),section("LANGUAGES",p.languages));
}
function analyzePosting(job){
  const {jd,role,company,workStatus,availability,sector} = job;
  const p = ranked(state.profile,`${role} ${jd}`);
  const text = normalize(jd);
  const {matched,missing,findings}=comparePosting(jd,p);
  const terms=findings.map(r=>r.label.split(" (")[0]);
  const risks = [];
  if(!terms.length) risks.push("No recognized keywords in the posting. A match score is unavailable.");
  if(missing.length) risks.push("Missing from your master resume: "+missing.join(", ")+". Include only skills you can demonstrate.");
  if(/\b(english|french|german|luxembourgish|dutch|spanish|italian|portuguese)\b/.test(text))
    risks.push("Check required proficiency against your listed languages: "+(p.languages||"none listed")+". A keyword match does not confirm fluency.");
  if(/confirm|sponsorship/i.test(workStatus)) risks.push("Confirm work authorization and any sponsorship requirements with the employer.");
  if(/\bsenior\b|\b[5-9]\+? years\b/.test(text)) risks.push("Check the required experience level against your dates.");
  if(/to confirm|candidate/i.test(buildResume(p))) risks.push("Review current study status and unconfirmed dates before sending.");
  if(!risks.length) risks.push("Review dates, qualifications and employer requirements before submitting.");
  const target = (role?`the ${role} position`:"the advertised position")+(company?` at ${company}`:"");
  const examples = p.experience.filter(e=>e.bullets.length).slice(0,2).map(e=>{
    const relevance = line=>terms.filter(t=>contains(normalize(line),t)).length;
    return {...e,bullets:[...e.bullets].sort((a,b)=>relevance(b)-relevance(a))};
  });
  const skillList = p.skills.filter(s=>contains(text,s)).slice(0,4).join(", ");
  const skills = skillList?`My relevant skills include ${skillList}.`:"";
  const confirmedStatus=/confirm/i.test(workStatus)?"":workStatus;
  const details = [availability,confirmedStatus].filter(Boolean).join("\n");
  const signature = `Kind regards,\n${p.name}`+(p.contact?`\n${p.contact}`:"");
  const docs = {
    resume:buildResume(p,{...job,workStatus:confirmedStatus}),
    cover:paragraphs("Dear Hiring Manager,",`I am applying for ${target}. ${skills}`.trim(),
      ...examples.map((e,i)=>`${i?"I also bring experience":"My background includes work"} as ${e.title} at ${e.org}.\n${bullets(e.bullets.slice(0,i?1:2))}`),
      details,"I would welcome a conversation about the team's priorities and how I could contribute. Thank you for considering my application.",`Sincerely,\n${p.name}`),
    email:paragraphs(`Subject: ${role||"Job application"} - ${p.name}`,"Dear Hiring Manager,",
      `Please consider my application for ${target}. ${skills}`.trim(),details,
      "Could we arrange a short conversation about the role?",signature),
    linkedin:`Hello, I'm interested in ${target}. ${skills} I would be glad to connect and learn more about the team. ${p.name}`.replace(/  +/g," "),
    followup:paragraphs("Dear Hiring Manager,",`I'm following up on my application for ${target}. I remain interested and would appreciate any update on next steps.`,"Thank you for your time.",signature),
    interview:paragraphs(`Why ${target}? What would you prioritize in the first month?`,
      ...examples.map(e=>`Prepare a concrete example from ${e.org}. What was the situation, what did you do, and how did you measure the result?\n${e.bullets[0]}`),
      matched.length && `Prepare examples for: ${matched.slice(0,5).join(", ")}.`,
      missing.length && `How would you approach a task involving ${missing.slice(0,3).join(", ")}? Be clear about gaps.`,
      `Confirm working languages, availability and work authorization.\n${p.languages}\n${details}`),
    sprint:paragraphs(`Day 1: Verify requirements for ${target} and review your resume.`,
      "Day 2: Proofread your letter, submit through the employer's portal and record the date.",
      "Day 3: Identify a relevant recruiter or team lead.",
      `Day 4: Research comparable ${sector} openings in Luxembourg.`,
      missing.length?`Day 5: Plan a learning exercise in ${missing[0]}.`:"Day 5: Prepare a sample of relevant work.",
      "Day 6: Rehearse interview examples and prepare questions.",
      "Day 7: Check your application status and decide when to follow up.")
  };
  return {report:{matched,missing,findings,risks,at:now()},docs};
}
function score(report){
  if(!report) return "Not scored";
  const result=weighted(report);
  if(result!==null) return result+"%";
  const total = report.matched.length+report.missing.length;
  return total?Math.round(report.matched.length*100/total)+"%":"N/A";
}

const icon = name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
const symbol = (name,color="")=>`<span class="symbol ${color}">${icon(name)}</span>`;
const route = (href,label,image="",style="btn")=>`<a class="${style}" href="#${href}">${image?icon(image):""}${esc(label)}</a>`;
function external(href,label,style="link"){
  const safe = webURL(href);
  return safe?`<a class="${style}" href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon("ExternalLink")}</a>`:"";
}
const action = (name,label,image,style="")=>`<button type="button" class="${style}" data-action="${name}">${icon(image)}${esc(label)}</button>`;
const tool = (name,label,image)=>`<button type="button" class="icon" data-action="${name}" aria-label="${esc(label)}" title="${esc(label)}">${icon(image)}</button>`;
const heading = (title,subtitle="",actions="")=>`<div class="heading"><div><h1>${esc(title)}</h1>${subtitle?`<p class="sub">${esc(subtitle)}</p>`:""}</div><div class="actions">${actions}</div></div>`;
const section = (title,body,more="")=>`<section class="group"><div class="line"><h2>${esc(title)}</h2>${more}</div>${body}</section>`;
const empty = (message,actions="")=>`<div class="empty">${esc(message)}<div class="actions">${actions}</div></div>`;
const labelText = (title,desc)=>`<div class="grow"><strong>${esc(title)}</strong><small>${esc(desc)}</small></div>`;
const row = (href,title,desc,image="FileText",color="")=>`<a class="row" href="#${href}">${symbol(image,color)}${labelText(title,desc)}${icon("ChevronRight")}</a>`;
const field = (name,label,value="",placeholder="",type="text",extra="")=>`<label for="${name}">${esc(label)}<input type="${type}" name="${name}" id="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${extra}></label>`;
const area = (name,label,value="",rows=3,placeholder="")=>`<label class="wide" for="${name}">${esc(label)}<textarea id="${name}" name="${name}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
const options = (values,current)=>values.map(v=>`<option${v===current?" selected":""}>${esc(v)}</option>`).join("");
const select = (name,label,values,current)=>`<label for="${name}">${esc(label)}<select name="${name}" id="${name}">${options(values,current)}</select></label>`;
const saveButton = label=>`<button type="submit" class="primary">${icon("Save")}${esc(label)}</button>`;
const newMatch = route("jobMatch","Match a job","ScanSearch","btn primary");
const titleFor = job=>job.role||job.company||"Untitled posting";
const jobName = job=>[job.role,job.company].filter(Boolean).join(" at ")||"Untitled posting";
const findJob = id=>state.jobs.find(j=>j.id===id);
const analyses = ()=>state.jobs.filter(j=>j.report).sort((a,b)=>b.report.at.localeCompare(a.report.at));
const newJob = ()=>({...state.settings,company:"",role:"",url:"",jd:""});
function linkedIn(query){
  const u = new URL("https://www.linkedin.com/jobs/search/");
  u.searchParams.set("keywords",query);
  u.searchParams.set("location","Luxembourg");
  return u.href;
}
function roleSearch([title,category]){
  const url = category ? "https://en.moovijob.com/job-offers/jobs-luxembourg/"+category : linkedIn(title);
  return `<a class="row" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
    ${symbol("BriefcaseBusiness")}${labelText(title,category?"Luxembourg · Moovijob":"Luxembourg · LinkedIn Jobs")}${icon("ArrowUpRight")}</a>`;
}
function stats(){
  return `<div class="stats">${stages.map((s,i)=>`<a href="#pipeline/${s}" style="--stage:${colors[i]}"><b>${state.jobs.filter(j=>j.stage===s).length}</b>${s}</a>`).join("")}</div>`;
}
function dashboard(){
  const p = state.profile;
  const name = p.name.split(" ")[0];
  const latest = analyses()[0];
  const total = state.jobs.filter(j=>j.stage!=="Saved").length;
  const sections = [p.name,p.contact,p.location,p.summaryFacts,p.education,p.experience,p.skills,p.projects,p.languages,p.certifications];
  const filled = sections.filter(v=>v.length).length;
  const metric = (href,name,value,hint,image,color,id)=>`<a href="#${href}" class="metric"><span>${name}</span>${symbol(image,color)}<b id="${id}">${esc(value)}</b><small>${esc(hint)}</small></a>`;
  const recent = state.jobs.slice(0,4).map(j=>row("pipeline/edit/"+j.id,jobName(j),`${j.stage} · ${when(j.updated)}`,"BriefcaseBusiness","blue")).join("");
  return heading(name?"Welcome back, "+name:"Career dashboard","Luxembourg · "+new Date().toLocaleDateString("en-GB",{dateStyle:"long"}),(name?"":importButton())+route("resources","Find jobs","Search")+newMatch)+`
    <div class="stack">
      <div class="metrics">
        ${metric("profileDetails","Profile",Math.round(filled*100/sections.length)+"%",`${filled}/${sections.length} sections filled`,"FileUser","","dashResumeScore")}
        ${metric("results","Job match",latest?(latest.outdated||state.profileUpdated>latest.report.at?"Review":score(latest.report)):"N/A",latest?jobName(latest):"No posting yet","Target","blue","dashAtsScore")}
        ${metric("pipeline","Submitted",total,`${state.jobs.filter(j=>j.stage==="Interview").length} in interview`,"BriefcaseBusiness","gold","dashApplications")}
      </div>
      <div class="grid">
        ${section("Application pipeline",stats(),route("analytics","Analytics","ArrowRight","link"))}
        ${agenda(3)}
        ${section("Profile review",name?checklist(p):empty("No master resume yet.",route("profileDetails/edit","Create resume","Plus")+route("settings","Restore backup","Upload")))}
        ${section("Recent activity",recent||empty("No jobs tracked yet.",route("pipeline/new","Add application","Plus","link")),route("interviews","Interviews","CalendarDays","link"))}
        ${section("Suggested searches",[
          ["Cyber Security Engineer"],["IT consulting · English","field-it-consulting/language-en"],
          ["IT infrastructure · English","field-it-infrastructure-system-network/language-en"],
          ["Business Intelligence Consultant","profession-business-intelligence-consultant"]
        ].map(roleSearch).join(""),route("resources","Job boards","ArrowRight","link"))}
        ${section("Resume versions",row("profileDetails","Master Resume",`${p.experience.length} roles · ${p.skills.length} skills`,"FileUser","blue")+
          analyses().slice(0,2).map(j=>row("results/"+j.id+"/resume",jobName(j),"Tailored resume","FileText","blue")).join("")+
          Object.entries(templates).map(([k,[name,role]])=>row("versions/"+k,name,state.versions[k]?"Edited version":role+" draft","Files","blue")).join(""),route("versions","View all","ArrowRight","link"))}
      </div>
    </div>`;
}
function resources(){
  return heading("Job Search","Luxembourg",newMatch)+`<div class="stack">
    ${feedUI()}
    <form class="group stack" id="jobSearch"><h2>Search LinkedIn Jobs</h2>
      <div class="actions"><input class="grow" id="keywords" type="search" aria-label="Job title or keywords" placeholder="Job title, company or skill" required>
      <a class="btn primary" id="searchJobs" href="${esc(linkedIn(""))}" target="_blank" rel="noopener noreferrer">Search jobs ${icon("ExternalLink")}</a></div>
    </form>
    ${section("Job boards and resources",`<div id="resourceLinks">${LUX_RESOURCES.map(([name,desc,url])=>`<a class="row" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${symbol("Globe","blue")}${labelText(name,desc)}${icon("ExternalLink")}</a>`).join("")}</div>`)}
  </div>`;
}
function contactLinks(p){
  return p.contact.split("|").map(s=>s.trim()).map(part=>{
    if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(part)) return `<a class="link" href="mailto:${esc(encodeURIComponent(part).replace("%40","@"))}">${icon("Mail")}${esc(part)}</a>`;
    if(/^\+?[\d ()-]{6,}$/.test(part)) return `<a class="link" href="tel:${part.replace(/[^\d+]/g,"")}">${icon("Phone")}${esc(part)}</a>`;
    return external(part,part)||esc(part);
  }).join(" ");
}
function experienceFields(e={title:"",org:"",dates:"",bullets:[]}){
  return `<fieldset class="fields">
    <label>Role title<input name="title" value="${esc(e.title)}" required pattern=".*\\S.*"></label>
    <label>Employer<input name="org" value="${esc(e.org)}" required pattern=".*\\S.*"></label>
    <label>Dates<input name="dates" value="${esc(e.dates)}"></label>
    <div class="actions">${action("removeExp","Remove role","Trash2","danger")}</div>
    <label class="wide">Experience highlights<textarea name="bullets" rows="4">${esc(e.bullets.join("\n"))}</textarea></label>
  </fieldset>`;
}
function checklist(p){
  const issues=checks(p);
  return issues.length?`<ul>${issues.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:staticReview();
}
function staticReview(){return "<p>Basic profile checks passed.</p>"}
function profile(){
  const p = imported||state.profile;
  if(record==="edit"){
    return heading("Edit master resume")+`<form id="profileForm" class="stack">
      <section class="group fields">
        ${field("name","Name",p.name,"","text",'required pattern=".*\\S.*"')}${field("location","Location",p.location)}
        <div class="wide">${field("contact","Phone | Email | Profile URL",p.contact)}</div>
        ${area("summaryFacts","Summary",p.summaryFacts.join("\n"))}
        ${area("skills","Skills (comma separated)",p.skills.join(", "),4)}
        <div class="wide">${field("languages","Languages",p.languages)}</div>
      </section>
      <section class="group stack"><h2>Experience</h2><div class="stack" id="experience">${p.experience.map(experienceFields).join("")}</div>
        <div>${action("addExp","Add role","Plus")}</div></section>
      <section class="group fields">${["education","projects","certifications"].map(k=>area(k,prettyTerm(k),p[k].join("\n"))).join("")}</section>
      <div class="actions">${saveButton("Save resume")}${route("profileDetails","Cancel")}</div></form>`;
  }
  if(!p.name) return heading("Master Resume")+section("Your resume",empty("No resume added yet.",importButton()+route("profileDetails/edit","Create resume","Plus")+route("settings","Restore backup","Upload")));
  return heading("Master Resume",state.profileUpdated?"Updated "+when(state.profileUpdated):p.location,importButton()+route("profileDetails/edit","Edit resume","Pencil","btn primary")+docTools())+
    `<section class="group stack"><div class="actions">${contactLinks(p)}</div><pre id="docText">${esc(buildResume(p))}</pre></section>`;
}
function updateProfile(form){
  const values = fieldsOf(form);
  const experience = [...form.querySelectorAll("fieldset")].map(fs=>{
    const value = k=>fs.querySelector(`[name="${k}"]`).value.trim();
    return {title:value("title"),org:value("org"),dates:value("dates"),bullets:lines(value("bullets"))};
  });
  const {name,location,contact,languages} = values;
  state.profile = {name,location,contact,languages,experience,skills:values.skills.split(/[,\n]/).map(s=>s.trim()).filter(Boolean)};
  for(const k of ["education","summaryFacts","projects","certifications"]) state.profile[k] = lines(values[k]);
  imported=null;
  state.profileUpdated = now();
  persist("Master resume saved.");
  go("profileDetails");
}

function preferences(o){
  return select("sector","Target sector",sectors,o.sector)+select("workStatus","Work status",statuses,o.workStatus)+
    `<div class="wide">${field("availability","Availability",o.availability,"e.g. Available from 1 September")}</div>`;
}
function postingFields(o,tracker){
  return `${field("company","Company",o.company,"e.g. Deloitte Luxembourg")}
    ${field("role","Role title",o.role,"e.g. Cyber Security Consultant","text",tracker?'required pattern=".*\\S.*"':"")}
    <div class="wide"><label for="url">Job posting URL</label><div class="flex">
      <input id="url" name="url" class="grow" type="text" inputmode="url" autocapitalize="off" placeholder="https://..." value="${esc(o.url)}">
      <span id="postingLink">${external(o.url,"Open")}</span></div><small id="urlError" class="danger" role="alert"></small>
      <div class="actions">${action("extract","Import posting","Download","link")}<small>SmartRecruiters, Greenhouse, Lever</small></div>
    </div>`;
}
function validateURL(){
  const input = $("#url");
  const url = webURL(input.value);
  const error = input.value.trim() && !url?"Enter a valid HTTP or HTTPS website address.":"";
  input.setCustomValidity(error);
  $("#urlError").textContent = error;
  $("#postingLink").innerHTML = external(url,"Open");
  return !error;
}
function jobMatch(){
  const prior = findJob(record);
  const o = prior||state.draft||newJob();
  return heading("Job Match",prior?jobName(prior):"New posting",route("resources","Find jobs","Search"))+
    `<form class="stack" id="matchForm">
      <section class="group fields">${postingFields(o)}
        ${area("jd","Job description",o.jd,9,"Paste the job description, responsibilities and requirements")}
        ${preferences(o)}
      </section>
      <div class="actions">
        <button id="run" class="primary" type="submit">${icon("ScanSearch")}${prior?"Regenerate package":"Analyze and generate package"}</button>
        ${route("profileDetails","View profile used","FileUser")}${action("clear","Clear posting","X")}
      </div>
    </form>`;
}
function saveJob(data,previous){
  const job = {
    id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),
    stage:"Saved",notes:"",followup:"",interview:"",report:null,docs:null,
    ...previous,...data,updated:now()
  };
  job.events=previous?[...eventsFor(previous)]:[];
  if(job.stage!==previous?.stage) job.events.push({stage:job.stage,at:job.updated});
  state.jobs = [job,...state.jobs.filter(j=>j.id!==job.id)];
  return job;
}
function match(form){
  if(!validateURL()) return;
  const data = fieldsOf(form);
  if(!data.jd){
    $("#jd").setCustomValidity("Paste a job description first.");
    $("#jd").reportValidity();
    return;
  }
  data.url = webURL(data.url);
  const prior = findJob(record);
  if(!state.profile.name){toast("Add a master resume first. Your new posting draft is saved.");return}
  if(duplicate(data,prior)) return;
  if(prior?.report){
    if(!confirm("Regenerate this package? Earlier documents will be available in version history.")) return;
    for(const [type,text] of Object.entries(prior.docs)) archive(prior,type,text);
  }
  const job = saveJob({...data,...analyzePosting(data),outdated:false},prior);
  if(!prior) state.draft = null;
  persist("Package saved to Applications.");
  go("results/"+job.id);
}
function jobForm(j){
  const o = j||{...newJob(),stage:stages.includes(tab)?tab:"Saved",notes:"",interview:"",followup:""};
  return heading(j?"Edit application":"Add application",j?jobName(j):"",j?external(j.url,"Open posting","btn"):"")+
    `<form class="stack" id="jobForm">
      <section class="group fields">
        ${postingFields(o,true)}
        ${select("stage","Stage",stages,o.stage)}${field("followup","Follow-up date",o.followup,"","date")}
        ${field("interview","Interview date and time",o.interview,"","datetime-local")}
        ${select("sector","Target sector",sectors,o.sector)}
        ${field("deadline","Closing date",o.deadline||"","","date")}
        ${field("salary","Listed annual salary (EUR)",o.salary||"","","number",'min="0"')}
        ${field("variant","Submitted resume version",o.variant||"","e.g. Cloud security")}
        ${area("jd","Job description",o.jd,5)}${area("notes","Notes",o.notes)}
      </section>
      <div class="line"><div class="actions">${saveButton("Save application")}${route("pipeline","Cancel")}</div>
        ${j?action("delete","Delete application","Trash2","danger"):""}</div></form>`;
}
function updateJob(form){
  if(!validateURL()) return;
  const j = findJob(tab);
  const data = fieldsOf(form);
  data.url = webURL(data.url);
  if(duplicate(data,j)) return;
  const changed = j?.report && ["role","company","jd","sector"].some(k=>data[k]!==j[k]);
  if(changed && !confirm("Posting changed. Keep the existing documents and score as a previous version until you regenerate them?")) return;
  const job = saveJob({...newJob(),...j,...data,outdated:Boolean(changed||j?.outdated)},j);
  persist("Application saved.");
  go(job.stage==="Interview"?"interviews":"pipeline");
}
function applications(interviews=false){
  if(!interviews && record==="new") return jobForm();
  if(!interviews && record==="edit" && findJob(tab)) return jobForm(findJob(tab));
  const stage = interviews?"Interview":stages.includes(record)?record:"All";
  const jobs = state.jobs.filter(j=>stage==="All" || j.stage===stage);
  if(interviews) jobs.sort((a,b)=>(a.interview||"z").localeCompare(b.interview||"z"));
  const filter = interviews?"":`<select class="compact" id="stageFilter" aria-label="Filter by stage">${options(["All",...stages],stage)}</select>`;
  return heading(interviews?"Interviews":"Applications",`${jobs.length} ${jobs.length===1?"role":"roles"}`,filter+action("csv","CSV","Download")+route(stage==="All"?"pipeline/new":"pipeline/new/"+stage,"Add application","Plus","btn primary"))+
    `<div class="stack">${interviews?agenda():""}<section class="group">${jobs.map(j=>{
      const details = [j.role&&j.company,j.stage,j.report&&score(j.report)+" match",j.interview && "Interview: "+new Date(j.interview).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"}),
        j.followup && "Follow-up: "+when(j.followup+"T12:00")].filter(Boolean).join(" · ");
      return `<div class="row wrap">${symbol(interviews?"CalendarDays":"BriefcaseBusiness","blue")}
        ${labelText(titleFor(j),details)}
        <div class="actions">${external(j.url,"Posting")}
        ${j.report?route(`results/${j.id}`+(interviews?"/interview":""),interviews?"Interview prep":"Package","Files"):""}
        ${route("jobMatch/"+j.id,j.report?"Reanalyze":"Match","ScanSearch")}
        ${route("pipeline/edit/"+j.id,"Edit","Pencil")}</div></div>`;
    }).join("")||empty(interviews?"No applications at interview stage.":"No applications in this view.",
      interviews?route("pipeline","All applications","BriefcaseBusiness"):newMatch)}</section></div>`;
}
function chips(terms,kind){
  return `<div class="actions">${terms.map(t=>`<span class="chip ${kind}">${esc(t)}</span>`).join("")||"<small>None</small>"}</div>`;
}
function results(){
  const reports = analyses();
  const job = record?findJob(record):reports[0];
  if(record && !job) return heading("ATS Score")+empty("This saved posting is unavailable.",route("pipeline","Applications","BriefcaseBusiness"));
  if(!job?.report) return heading("ATS Score")+section("Job match",empty("No posting analyzed yet.",newMatch));
  const r = job.report;
  const picker = `<select class="compact" aria-label="Analyzed posting" id="reportPicker">${reports.map(j=>`<option value="${j.id}" ${j===job?"selected":""}>${esc(jobName(j))} · ${when(j.report.at)}</option>`).join("")}</select>`;
  const active = Object.hasOwn(docNames,tab)?tab:"resume";
  const stale = job.outdated || state.profileUpdated>r.at;
  return heading("ATS Score",jobName(job),external(job.url,"Open posting","btn")+route("pipeline/edit/"+job.id,"Application","Pencil")+route("jobMatch/"+job.id,"Reanalyze","ScanSearch","btn primary"))+
    `<div class="stack">
      <div class="line">${picker}<span class="chip ${stale?"gold":"good"}">${stale?"Previous version · review changes":"Analyzed "+when(r.at)}</span></div>
      <section class="group stack">
        <div class="flex"><b class="score" id="scoreNum">${score(r)}</b><div><h2>Keyword match</h2><p class="sub small">${r.matched.length} of ${r.matched.length+r.missing.length} recognized terms in the master resume · Weighted 3:2:1 for required, mentioned and preferred terms. Not a hiring prediction.</p></div></div>
        ${postingReview(job)}
      </section>
      <section class="group">${assistantPanel(job)}</section>
      </section>
      ${section("Application checks",`<ul>${r.risks.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`)}
      <section class="group stack" id="document">
        <h2>Application package</h2>
        <div class="tabs">${Object.entries(docNames).map(([k,name])=>`<a href="#results/${job.id}/${k}" ${active===k?'aria-current="page"':""}>${name}</a>`).join("")}</div>
        ${active==="resume"?'<small id="resumeComparison"></small>':""}
        ${docEditor(job.docs[active],docNames[active])}
        ${revision(job,active)}
      </section>
    </div>`;
}

function docTools(){
  return action("pdf","PDF","Download")+action("word","DOCX","Download")+action("preview","Preview","FileText")+tool("copy","Copy text","Copy")+tool("download","Download .txt","Download")+tool("print","Print or save as PDF","Printer");
}
function docEditor(value,title){
  return `<div class="line"><h3>${esc(title)}</h3><div class="actions">${docTools()}</div></div>
    <textarea id="docText" class="doc" aria-label="${esc(title)}">${esc(value)}</textarea>
    <div class="actions">${page==="results"?action("ai","Local AI draft","ScanSearch"):""}${action("saveDoc","Save changes","Save","primary")}${action("undoDoc","Discard changes","X")}</div>`;
}
function library(){
  const versions = page==="versions", covers = page==="applicationPackage";
  if(versions && Object.hasOwn(templates,record)){
    const [name,role,keywords] = templates[record];
    return heading(name,role,route("versions","All versions","Files"))+
      `<section class="group stack">${docEditor(state.versions[record]??buildResume(ranked(state.profile,keywords),{role}),"Resume")}</section>`;
  }
  const jobs = analyses();
  const entries = jobs.map(j=>row(`results/${j.id}/${covers?"cover":"resume"}`,jobName(j),`${covers?"Cover letter":versions?"Resume":"Application package"} · ${when(j.report.at)}`,covers?"Mail":"Files","blue")).join("");
  const master = row("profileDetails","Master Resume",state.profile.name,"FileUser");
  const variants = Object.entries(templates).map(([k,[name,role]])=>row("versions/"+k,name,state.versions[k]?"Edited version":role+" draft","Files")).join("");
  const list = entries||empty(covers?"No cover letters yet.":"No job-specific documents yet.",newMatch);
  return heading(pages[page][0],"",newMatch)+`<div class="stack">
    ${covers?"":section("Resume library",master+variants)}
    ${section(covers?"Letters":versions?"Tailored resumes":"Application packages",list)}
    </div>`;
}
function currentDocument(){
  const job = findJob(record)||analyses()[0];
  const type = Object.hasOwn(docNames,tab)?tab:"resume";
  const name = page==="profileDetails"?"Master Resume":page==="versions"?templates[record][0]:jobName(job)+" "+docNames[type];
  const el = $("#docText");
  return {el,name,text:el.value??el.textContent,type,job};
}
function saveDoc(){
  const {job,text,type,el} = currentDocument();
  if(page==="versions") state.versions[record] = text;
  else if(job.docs[type]!==text){archive(job,type,job.docs[type]);job.docs[type] = text;}
  el.defaultValue = text;
  if(page==="results"){
    const previous=$("#document details");
    if(previous) previous.remove();
    $("#document").insertAdjacentHTML("beforeend",revision(job,type));
  }
  persist("Document saved.");
}
function download(text,name,type="text/plain"){
  const url = URL.createObjectURL(new Blob([text],{type:type+";charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function copyText(){
  const {text} = currentDocument();
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied.");
  } catch {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.cssText = "position:fixed;left:0;top:0;width:1px;opacity:0";
    document.body.append(temp);
    temp.select();
    let copied = false;
    try { copied = document.execCommand("copy") } catch {}
    temp.remove();
    if(!copied){
      const el = $("#docText");
      if(el.select) el.select();
      else window.getSelection().selectAllChildren(el);
    }
    toast(copied?"Copied.":"Clipboard unavailable. Text selected for manual copy.");
  }
}
function printDoc(){
  $("#paper").textContent = currentDocument().text;
  document.body.classList.add("printing");
  window.print();
}
window.addEventListener("afterprint",()=>{
  document.body.classList.remove("printing");
  $("#paper").textContent = "";
});
function settings(){
  return heading("Settings")+`<div class="stack">
    ${optionsUI()}
    <form class="group stack" id="settingsForm"><h2>New posting defaults</h2>
      <div class="fields">${preferences(state.settings)}</div>
      <div>${saveButton("Save settings")}</div>
    </form>
    <section class="group stack"><h2>Local data</h2>
      <p class="sub">This browser only · ${state.jobs.length} tracked jobs · ${analyses().length} application packages</p>
      <p class="small">Backups contain personal information, notes and documents.</p>
      <div class="actions">${action("backup","Export backup","Download")}${action("restore","Restore backup","Upload")}${action("contactFile","Export autofill profile","FileUser")}
        <input id="backupFile" hidden type="file" accept=".json,application/json"></div>
    </section>
  </div>`;
}
async function restore(file){
  if(!file) return;
  try {
    const data = JSON.parse(await file.text());
    if(!validWorkspace(data)) throw Error();
    if(!confirm(`Replace this dashboard with the backup for ${data.profile.name} (${data.jobs.length} jobs)?`)) return;
    state = data;
    readOnly = false;
    persist("Backup restored.");
    go("dashboard");
  } catch {toast("Invalid dashboard backup. Nothing changed.")}
}

function search(){
  const q = $("#search").value.trim();
  const panel = $("#suggestions");
  panel.hidden = !q;
  if(!q) return;
  const items = Object.entries(pages).map(([k,[name]])=>[k,name,"Page",""]);
  const p = state.profile;
  items.push(["profileDetails",p.name,"Master resume",buildResume(p)]);
  for(const skill of p.skills) items.push(["profileDetails",skill,"Skill",""]);
  for(const [k,[name,role]] of Object.entries(templates)) items.push(["versions/"+k,name,"Resume",role+" "+(state.versions[k]||"")]);
  for(const j of state.jobs){
    items.push(["pipeline/edit/"+j.id,jobName(j),j.stage,[j.jd,j.notes,j.url].join(" ")]);
    if(j.report) for(const [k,name] of Object.entries(docNames))
      items.push([`results/${j.id}/${k}`,jobName(j),name,j.docs[k]]);
  }
  const query = q.toLowerCase();
  const results = items.filter(([,title,kind,content])=>[title,kind,content].join(" ").toLowerCase().includes(query))
    .sort((a,b)=>Number(b[1].toLowerCase().includes(query))-Number(a[1].toLowerCase().includes(query))).slice(0,10);
  panel.innerHTML = results.map(([href,title,kind])=>`<a class="result" href="#${href}">${esc(title)}<small>${esc(kind)}</small></a>`).join("")+
    `<a class="result" href="${esc(linkedIn(q))}" target="_blank" rel="noopener noreferrer">${icon("ExternalLink")}Search LinkedIn Jobs for “${esc(q)}”</a>`;
}
function closeSearch(){
  $("#suggestions").hidden = true;
  $("#search").value = "";
}
function menu(open){
  document.body.classList.toggle("open",open);
  $("#menu").setAttribute("aria-expanded",String(open));
  if(open) $("#close").focus();
}
const views = {
  dashboard,profileDetails:profile,jobMatch,resources,results,pipeline:()=>applications(),
  interviews:()=>applications(true),settings,analytics,documents:library,versions:library,applicationPackage:library
};
let dirty = false;
let currentHash = "";
function go(path){
  dirty = false;
  if(location.hash==="#"+path) render();
  else location.hash = path;
}
function render(){
  const routeParts = location.hash.slice(1).split("/");
  [page,record,tab] = routeParts;
  if(!Object.hasOwn(views,page)) page = "dashboard";
  currentHash = location.hash;
  dirty = false;
  closeSearch();
  menu(false);
  const p = state.profile;
  const words = (p.name.trim()||"My profile").split(/\s+/);
  const initials = words[0][0]+(words.length>1?words.at(-1)[0]:"");
  $(".who").innerHTML = `<b class="mark avatar">${esc(initials.toUpperCase())}</b><span>${esc(p.name||"My profile")}</span>`;
  document.title = `${pages[page][0]} | Luxembourg Career Intelligence`;
  $("nav").innerHTML = Object.entries(pages).map(([k,[title,image]])=>
    `<a class="navlink" href="#${k}" ${page===k?'aria-current="page"':""}>${icon(image)}${title}</a>`).join("");
  $("#view").innerHTML = views[page]();
  $("#view").focus({preventScroll:true});
  if($("#url")) validateURL();
  const doc = $("#document");
  renderExtras();
  if(doc && tab) doc.scrollIntoView();
  else window.scrollTo(0,0);
}
function canLeave(){
  return !dirty || confirm("Discard unsaved changes?");
}
window.addEventListener("hashchange",()=>{
  if(location.hash===currentHash) return;
  if(!canLeave()){
    history.replaceState(null,"",currentHash||"#dashboard");
    const picker = $("#reportPicker");
    if(picker) picker.value = (findJob(record)||analyses()[0]).id;
    return;
  }
  render();
});
window.addEventListener("beforeunload",event=>{
  if(draftTimer) persist();
  if(dirty){event.preventDefault();event.returnValue=""}
});
const actions = {
  clear(){
    if(!canLeave()) return;
    if(findJob(record) && state.draft && !confirm("Clear the new posting draft too? Saved applications will not change.")) return;
    state.draft = null;
    persist();
    go("jobMatch");
  },
  addExp(){
    $("#experience").insertAdjacentHTML("beforeend",experienceFields());
    $("#experience fieldset:last-child input").focus();
    dirty = true;
  },
  removeExp(el){
    el.closest("fieldset").remove();
    dirty = true;
  },
  delete(){
    const job = findJob(tab);
    if(!job || !confirm("Delete this application and all its generated documents?")) return;
    state.jobs = state.jobs.filter(j=>j!==job);
    persist("Application removed.");
    go("pipeline");
  },
  saveDoc(){
    if(!$("#docText").value.trim()) return toast("Document cannot be empty.");
    saveDoc();
    dirty = false;
  },
  undoDoc(){
    $("#docText").value = $("#docText").defaultValue;
    dirty = false;
  },
  copy:copyText,
  download(){
    const {name,text} = currentDocument();
    download(text,name.replace(/[^a-z0-9._-]+/ig,"-").slice(0,100)+".txt");
  },
  print:printDoc,
  backup(){download(JSON.stringify(state,null,2),"lux-career-"+now().slice(0,10)+".json","application/json")},
  restore(){$("#backupFile").click()}
};
document.addEventListener("click",event=>{
  const button = event.target.closest("[data-action]");
  const anchor = event.target.closest("a");
  if(button) actions[button.dataset.action](button);
  if(anchor && anchor.getAttribute("href")?.startsWith("#") && anchor.hash===location.hash && !anchor.target && !event.metaKey && !event.ctrlKey){
    event.preventDefault();
    if(canLeave()) render();
  }
  if(anchor || !event.target.closest(".search")) $("#suggestions").hidden = true;
});
document.addEventListener("input",event=>{
  const el = event.target;
  if(el.id==="search"){search();return}
  if(el.id==="keywords"){
    $("#searchJobs").href = linkedIn(el.value.trim());
    return;
  }
  if(el.id==="jd") el.setCustomValidity("");
  if(el.id==="url") validateURL();
  if(el.form?.id==="matchForm" && !findJob(record)){
    state.draft = fieldsOf(el.form);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(()=>persist(),250);
  } else if(el.id==="docText" || ["profileForm","settingsForm","jobForm","matchForm"].includes(el.form?.id)) dirty = true;
});
document.addEventListener("change",event=>{
  const el = event.target;
  if(el.id==="reportPicker"){
    if(canLeave()) go("results/"+el.value);
    else el.value = (findJob(record)||analyses()[0]).id;
  }
  if(el.id==="stageFilter") go(el.value==="All"?"pipeline":"pipeline/"+el.value);
  if(el.id==="backupFile"){
    restore(el.files[0]);
    el.value = "";
  }
});
document.addEventListener("submit",event=>{
  event.preventDefault();
  const form = event.target;
  switch(form.id){
    case "profileForm": updateProfile(form);break;
    case "matchForm": match(form);break;
    case "jobForm": updateJob(form);break;
    case "jobSearch": $("#searchJobs").click();break;
    case "settingsForm":
      const settings = fieldsOf(form);
      if(state.draft){
        for(const key of Object.keys(defaults)){
          if(state.draft[key]===state.settings[key]) state.draft[key] = settings[key];
        }
      }
      state.settings = settings;
      dirty = false;
      persist("Default settings saved.");
      break;
  }
});
$("#search").addEventListener("focus",search);
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"){closeSearch();menu(false)}
  if(event.target.id==="search" && !$("#suggestions").hidden){
    if(event.key==="Enter") $("#suggestions a")?.click();
    if(event.key==="ArrowDown"){event.preventDefault();$("#suggestions a")?.focus()}
  }
});
$(".search").insertAdjacentHTML("afterbegin",icon("Search"));
function searchPlaceholder(){
  $("#search").placeholder = innerWidth<640?"Search":"Search jobs, companies, skills, documents";
}
searchPlaceholder();
window.addEventListener("resize",searchPlaceholder);
$("#menu").innerHTML = icon("Menu");
$("#close").innerHTML = icon("X");
$("#menu").onclick = ()=>menu(true);
$("#close").onclick = $("#scrim").onclick = ()=>menu(false);
initializeExtras();
loadWorkspace();
render();
