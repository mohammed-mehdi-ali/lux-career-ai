const importButton=()=>`<label class="btn">${icon("Upload")}Import resume<input hidden id="resumeFile" type="file" accept=".txt,.docx,.pdf"></label>`;
let imported=null;
function fileDialog(title,html){
  const dialog=$("#dialog");
  dialog.innerHTML=`<div class="stack"><div class="line"><h2>${esc(title)}</h2>${tool("closeDialog","Close","X")}</div>${html}</div>`;
  if(!dialog.open) dialog.showModal();
}
async function resumeText(file){
  if(file.size>10*1024*1024) throw Error("File exceeds 10 MB.");
  if(/\.txt$/i.test(file.name)) return file.text();
  if(/\.docx$/i.test(file.name)){
    const zip=await JSZip.loadAsync(await file.arrayBuffer());
    const content=await zip.file("word/document.xml").async("string");
    const xml=new DOMParser().parseFromString(content,"application/xml");
    return [...xml.getElementsByTagNameNS("*","p")].map(p=>[...p.getElementsByTagNameNS("*","t")].map(t=>t.textContent).join("")).join("\n");
  }
  if(!/\.pdf$/i.test(file.name)) throw Error("Select a PDF, DOCX or text resume.");
  const pdfjs=window.pdfLocal ? await import(window.pdfLocal.reader) : await import("./pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc=window.pdfLocal?.worker||new URL("./pdf.worker.min.mjs",location.href).href;
  const pdf=await pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
  try {
    let text="";
    for(let n=1;n<=Math.min(pdf.numPages,20);n++){
      const page=await pdf.getPage(n);
      const data=await page.getTextContent();
      for(const item of data.items) text+=(item.str||"")+(item.hasEOL?"\n":" ");
      text+="\n";
    }
    return text;
  } finally {await pdf.destroy()}
}
function parseResume(text){
  const p={name:"",location:"",contact:"",summaryFacts:[],experience:[],skills:[],education:[],languages:"",projects:[],certifications:[]};
  const source=lines(text).map(s=>s.replace(/^[•*-]\s*/,""));
  p.name=source.shift()||"";
  const sections={summaryFacts:/^(professional summary|profile|summary|objective|about me)$/i,skills:/^(technical |core |key )?(skills|competencies|expertise)$/i,
    experience:/^(professional |work |employment |relevant )?(experience|history|employment)$/i,education:/^education(\s+and training)?$/i,
    certifications:/^(certifications?|certificates?)$/i,languages:/^languages?$/i,projects:/^(selected |personal )?projects?$/i};
  let key="summaryFacts",role;
  for(const s of source){
    const heading=Object.keys(sections).find(k=>sections[k].test(s.split(":")[0].trim()));
    if(heading){key=heading;role=null;if(!s.includes(":")) continue}
    const line=heading?s.slice(s.indexOf(":")+1).trim():s;
    if(!line) continue;
    if(key==="summaryFacts" && /@|linkedin\.com|\+[\d ()-]{6,}/i.test(line)){
      const parts=line.split("|").map(t=>t.trim());
      if(parts.length>1&&!/@|\d|https:/i.test(parts[0])) p.location=parts.shift();
      p.contact=joined(p.contact,...parts);
    } else if(key==="languages") p.languages=[p.languages,line].filter(Boolean).join(", ");
    else if(key==="skills") p.skills.push(...line.split(/[,;|•]/).map(s=>s.trim()).filter(Boolean));
    else if(key==="experience"){
      if(!role||line.includes("|")){
        const [title,org="",dates=""]=line.split("|").map(s=>s.trim());
        role={title,org,dates,bullets:[]};p.experience.push(role);
      } else role.bullets.push(line);
    } else p[key].push(line);
  }
  return p;
}
async function readResume(file){
  if(!file) return;
  fileDialog("Import resume","<p>Reading document locally...</p>");
  try {
    const raw=await resumeText(file);
    if(!raw.trim()) throw Error("No readable text. Scanned documents require OCR.");
    if(!$("#dialog").open) return;
    fileDialog("Review imported text",area("rawResume","Resume text",raw.trim(),16)+`<div class="actions">${action("parse","Review fields","FileUser","primary")}</div>`);
  } catch(e){fileDialog("Import failed",`<p>${esc(e.message)}</p>`)}
}
async function wordDoc(){
  const {name,text}=currentDocument();
  const compact=state.layout==="Compact";
  const children=text.split("\n").map((line,i)=>{
    const head=i===0||/^[A-Z][A-Z ]{3,}$/.test(line);
    return new Word.Paragraph({spacing:{after:compact?35:80},keepNext:head,
      children:[new Word.TextRun({text:line,font:"Arial",size:i===0?28:compact?20:22,bold:head})]});
  });
  const doc=new Word.Document({creator:"Lux Career AI",sections:[{properties:{page:{margin:{top:800,bottom:800,left:900,right:900}}},children}]});
  download(await Word.Packer.toBlob(doc),filename(name)+".docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document");
}
const filename=s=>s.replace(/[^\p{L}\d._-]+/gu,"-").slice(0,100);
async function pdfDoc(){
  const {name,text}=currentDocument();
  const pdf=await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const bytes=Uint8Array.from(atob(fontData),c=>c.charCodeAt(0));
  const font=await pdf.embedFont(bytes,{subset:true});
  const compact=state.layout==="Compact";
  const margin=44;
  let page,y;
  function nextPage(){page=pdf.addPage([595,842]); y=785}
  nextPage();
  const available=595-margin*2;
  for(const [index,line] of text.replace(/\t/g,"    ").split(/\r?\n/).entries()){
    const head=index===0||/^[A-Z][A-Z ]{3,}$/.test(line);
    const size=index===0?15:head?12:compact?9.5:10.5;
    const fits=s=>font.widthOfTextAtSize(s,size)<=available;
    const draw=s=>{
      if(y<margin+(head?18:0)) nextPage();
      if(s) page.drawText(s,{font,size,x:margin,y,color:head?rgb(.02,.30,.18):rgb(.06,.09,.08)});
      y-=s?size*1.35:compact?5:9;
    };
    let buffer="";
    for(const word of line.trim().split(/\s+/)){
      const expanded=buffer?buffer+" "+word:word;
      if(fits(expanded)){buffer=expanded;continue}
      if(buffer) draw(buffer);
      buffer="";
      for(const c of word){
        if(!fits(buffer+c)){draw(buffer);buffer=""}
        buffer+=c;
      }
    }
    draw(buffer);
  }
  download(await pdf.save(),filename(name)+".pdf","application/pdf");
}
function showRevision(index){
  const {job,text,type}=currentDocument();
  const entry=job?.history?.[index];
  if(entry?.type!==type) return;
  fileDialog("Compare versions",`<div class="grid"><div><h3>Saved revision</h3><pre>${esc(entry.text)}</pre></div><div><h3>Current</h3><pre>${esc(text)}</pre></div></div>
    <button class="primary" data-use-revision="${index}">Load revision in editor</button>`);
}
