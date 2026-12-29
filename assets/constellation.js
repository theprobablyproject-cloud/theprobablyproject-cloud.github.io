(()=>{"use strict";
const root=document.getElementById("constellation-entries"),status=document.getElementById("constellation-status"),form=document.getElementById("registry-form"),search=document.getElementById("registry-search");
const controls={category:document.getElementById("registry-category"),subject:document.getElementById("registry-subject"),medium:document.getElementById("registry-medium"),date:document.getElementById("registry-date")};
if(!root||!status||!form||!search||Object.values(controls).some(x=>!x))return;
const norm=v=>String(v||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const initialParams=new URLSearchParams(window.location.search),reviewMode=initialParams.get("review")==="flight131";
let records=[],subjects=new Map();
function option(select,value,label){const o=document.createElement("option");o.value=value;o.textContent=label;select.append(o);}
function populate(){
 const values={category:new Set(),subject:new Set(),medium:new Set(),date:new Set()};
 records.forEach(r=>{if(r.recordType)values.category.add(r.recordType);(r.subjectIds||[]).forEach(id=>{const n=subjects.get(id);if(n)values.subject.add(id);});(r.medium||[]).forEach(v=>values.medium.add(v));if(r.date)values.date.add(String(r.date).slice(0,4));});
 Object.entries(values).forEach(([key,set])=>[...set].sort((a,b)=>String(a).localeCompare(String(b))).forEach(v=>option(controls[key],v,key==="subject"?subjects.get(v).name:v)));
}
function searchText(r){
 const related=(r.subjectIds||[]).map(id=>{const n=subjects.get(id);return n?[n.name,...(n.aliases||[])].join(" "):"";}).join(" ");
 const media=(r.medium||[]).flatMap(v=>{const n=norm(v);return n==="image"?["image","images","artwork"]:n==="comic"?["comic","comics"]:n==="music"?["music","album","albums","song","songs"]:[v];});
 return norm([r.title,r.summary,r.recordType,...(r.aliases||[]),...media,...(r.tags||[]),related].join(" "));
}
function routeFor(raw){
 if(typeof raw!=="string"||!raw.startsWith("/")||raw.startsWith("//")||raw.includes(".."))return null;
 return raw.replace(/^\/(editorial-web|research|alpha-clash-tcg-atlas|comics-creators-atlas|rippaverse-atlas|dick-tracy-atlas)(#|$)/,(m,p,s)=>"/"+p+".html"+s);
}
function syncUrl(){
 const params=new URLSearchParams(window.location.search);
 const values={q:search.value.trim(),category:controls.category.value,subject:controls.subject.value,medium:controls.medium.value,date:controls.date.value};
 Object.entries(values).forEach(([key,value])=>{if(value)params.set(key,value);else params.delete(key);});
 const query=params.toString(),url=window.location.pathname+(query?"?"+query:"")+window.location.hash;
 window.history.replaceState(null,"",url);
}
function render(){
 const query=norm(search.value),tokens=query.split(" ").filter(Boolean),selected={category:controls.category.value,subject:controls.subject.value,medium:controls.medium.value,date:controls.date.value};
 const activated=Boolean(reviewMode||query||Object.values(selected).some(Boolean));
 if(!activated){root.replaceChildren();root.hidden=true;status.textContent="The catalogue is ready. Search or choose a filter to begin.";syncUrl();return;}
 const matches=records.filter(r=>{
  if(selected.category&&r.recordType!==selected.category)return false;
  if(selected.subject&&!(r.subjectIds||[]).includes(selected.subject))return false;
  if(selected.medium&&!(r.medium||[]).includes(selected.medium))return false;
  if(selected.date&&String(r.date||"").slice(0,4)!==selected.date)return false;
  const hay=searchText(r);return !tokens.length||tokens.every(t=>hay.includes(t));
 }).sort((a,b)=>a.title.localeCompare(b.title));
 root.replaceChildren();root.hidden=false;status.textContent=reviewMode?"Showing "+matches.length+" of "+records.length+" Flight 131 review-only candidates — not published.":"Showing "+matches.length+" of "+records.length+" eligible public records.";
 if(!matches.length){const p=document.createElement("p");p.className="registry-empty";p.textContent="No public records match that combination. Try another name, alias or filter.";root.append(p);syncUrl();return;}
 matches.forEach(r=>{
  const card=document.createElement("article");card.className="registry-card";
  const meta=document.createElement("div");meta.className="registry-card-meta";
  const kind=document.createElement("span");kind.textContent=r.recordType;meta.append(kind);
  (r.medium||[]).slice(0,2).forEach(v=>{const s=document.createElement("span");s.textContent=v;meta.append(s);});
  if(r.publicationStatus){const s=document.createElement("span");s.textContent=r.publicationStatus;meta.append(s);}
  if(r.date){const d=document.createElement("span");d.textContent=(r.dateType==="last-verified"?"Last verified: ":"Date: ")+r.date;meta.append(d);}
  const h=document.createElement("h3");h.textContent=r.title;
  const p=document.createElement("p");p.className="registry-card-summary";p.textContent=r.summary||"Public catalogue record.";
  const actions=document.createElement("div");actions.className="registry-card-actions";
  const href=routeFor(r.canonicalRoute);if(href){const a=document.createElement("a");a.href=href;a.textContent="Open record →";actions.append(a);}
  card.append(meta,h,p,actions);root.append(card);
 });
 syncUrl();
}
async function load(){
 try{
  const [catalog,nodeData,aliasData]=await Promise.all([
   fetch("/data/constellation/v1/catalogue.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json();}),
   fetch("/data/editorial-web/v1/nodes.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json();}),
   fetch("/data/editorial-web/v1/aliases.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json();})
  ]);
  const nodes=(nodeData.records||[]).filter(n=>n.verificationStatus==="Verified"),aliases=aliasData.records||[];
  subjects=new Map(nodes.map(n=>[n.id,{name:n.name,aliases:aliases.filter(a=>a.canonicalNodeId===n.id&&a.verificationStatus==="Verified").map(a=>a.alias)}]));
  records=(catalog.records||[]).filter(r=>(reviewMode?(r.publicEligibility==="excluded-unpublished"&&String(r.publicationStatus||"").includes("Flight 131 review preview")):r.publicEligibility==="approved-public-index")&&r.publicationStatus&&r.source&&r.source.id&&r.id&&r.title&&r.canonicalRoute&&r.recordType);
  if(!records.length)throw Error();
  populate();
  search.value=initialParams.get("q")||"";
  Object.entries(controls).forEach(([key,control])=>{const value=initialParams.get(key);if(value&&Array.from(control.options).some(o=>o.value===value))control.value=value;});
  status.textContent="The catalogue is ready. Search or choose a filter to begin.";
  root.hidden=true;
  if(reviewMode||search.value.trim()||Object.values(controls).some(x=>x.value))render();
  else syncUrl();
 }catch(e){root.replaceChildren();root.hidden=true;status.textContent="The public catalogue could not be verified. No results are being displayed.";}
}
form.addEventListener("submit",e=>{e.preventDefault();render();});
search.addEventListener("input",render);
Object.values(controls).forEach(c=>c.addEventListener("change",render));
load();
})();