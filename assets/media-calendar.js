(()=>{
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const localKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const parseDate=s=>new Date(s+"T12:00:00");
const today=localKey(new Date());
const params=new URLSearchParams(location.search);
const fmt=d=>d.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});
const weekStart=d=>{const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const addDetail=(container,label,value)=>{if(value===undefined||value===null||value==="")return;const p=el("p");p.append(el("strong","",label+": "),document.createTextNode(String(value)));container.append(p)};
const safeUrl=value=>{try{const u=new URL(value,location.origin);return ["http:","https:"].includes(u.protocol)?u.href:null}catch{return null}};

/* Existing release calendar */
const q=$("#calendar-query"),m=$("#calendar-medium"),v=$("#calendar-view"),dt=$("#calendar-date"),out=$("#calendar-results"),empty=$("#calendar-empty"),status=$("#calendar-status"),range=$("#calendar-range-label");
if(q&&out){
 if(!dt.value)dt.value=today;
 if(params.get("q"))q.value=params.get("q");
 if(/^\\d{4}-\\d{2}-\\d{2}$/.test(params.get("date")||""))dt.value=params.get("date");
 let records=[],releaseRequested=false,releaseLoaded=false,releaseLoading=false;
 const requestReleases=()=>{
  releaseRequested=true;
  if(releaseLoaded){renderReleases();return}
  if(releaseLoading)return;
  releaseLoading=true;status.textContent="Loading releases for your selected view…";
  Promise.all(["01","02","03","04","05"].map(n=>fetch("/data/media-calendar/v1/releases-"+n+".json").then(r=>{if(!r.ok)throw Error("Release data unavailable");return r.json()})))
   .then(parts=>{records=parts.flatMap(p=>p.records||[]);releaseLoaded=true;$("#release-total").textContent=records.length;if(releaseRequested)renderReleases()})
   .catch(()=>{status.textContent="Release records could not be loaded.";empty.hidden=false})
   .finally(()=>{releaseLoading=false});
 };
 const releaseBounds=()=>{
  const d=parseDate(dt.value||today);let a=new Date(d),b=new Date(d);
  if(v.value==="week"){a=weekStart(d);b=new Date(a);b.setDate(b.getDate()+6)}
  if(v.value==="month"){a=new Date(d.getFullYear(),d.getMonth(),1,12);b=new Date(d.getFullYear(),d.getMonth()+1,0,12)}
  if(v.value==="year"){a=new Date(d.getFullYear(),0,1,12);b=new Date(d.getFullYear(),11,31,12)}
  return{a,b,start:localKey(a),end:localKey(b)}
 };
 const releaseLabel=b=>v.value==="day"?fmt(b.a):v.value==="week"?fmt(b.a)+" – "+fmt(b.b):v.value==="month"?b.a.toLocaleDateString("en-US",{month:"long",year:"numeric"}):String(b.a.getFullYear());
 function renderReleases(){
  const b=releaseBounds();range.textContent=releaseLabel(b);
  const term=q.value.trim().toLowerCase(),cat=m.value;
  const list=records.filter(r=>r.date>=b.start&&r.date<=b.end&&(!cat||r.medium===cat)&&(!term||[r.title,r.medium,r.subtype,r.publisher,r.platform,r.summary].join(" ").toLowerCase().includes(term)));
  status.textContent=list.length+" release record(s) · "+releaseLabel(b)+(cat?" · "+cat:"");
  out.replaceChildren();empty.hidden=!!list.length;let day="";
  list.forEach(r=>{
   if(day!==r.date){day=r.date;out.append(el("h3","calendar-day-heading",fmt(parseDate(day))))}
   const card=el("article","release-card"),meta=el("div","release-meta");
   meta.append(el("span","release-medium",r.medium),el("span","release-subtype",r.subtype));
   card.append(meta,el("h3","",r.title),el("p","release-summary",r.summary||""));
   const details=el("div","release-details");
   [["Publisher",r.publisher],["Platform",r.platform],["Format",r.format],["Territory",r.territory]].forEach(([k,val])=>addDetail(details,k,val));
   card.append(details);
   const foot=el("div","release-footer");foot.append(el("span","verification-status",r.verification||"Verification not separately stated"));
   const links=el("div","release-sources");
   (r.sources||[]).forEach((source,i)=>{const url=safeUrl(typeof source==="string"?source:source.url);if(!url)return;const a=el("a","",i?"Additional source":"Source");a.href=url;a.target="_blank";a.rel="noopener noreferrer";links.append(a)});
   foot.append(links);card.append(foot);
   if(r.relatedLinks?.length){const rel=el("div","release-related");rel.append(el("span","","TPP connections: "));r.relatedLinks.forEach(item=>{const url=safeUrl(item.href);if(!url)return;const a=el("a","",item.label);a.href=url;rel.append(a)});card.append(rel)}
   out.append(card);
  });
 }
 function moveRelease(n){const d=parseDate(dt.value||today);if(v.value==="day")d.setDate(d.getDate()+n);else if(v.value==="week")d.setDate(d.getDate()+7*n);else if(v.value==="month")d.setMonth(d.getMonth()+n);else d.setFullYear(d.getFullYear()+n);dt.value=localKey(d)}
 $("#calendar-prev")?.addEventListener("click",()=>{moveRelease(-1);requestReleases()});
 $("#calendar-next")?.addEventListener("click",()=>{moveRelease(1);requestReleases()});
 $("#calendar-today")?.addEventListener("click",()=>{dt.value=today;requestReleases()});
 $("#calendar-clear")?.addEventListener("click",()=>{q.value="";m.value="";v.value="month";dt.value=today;releaseRequested=false;out.replaceChildren();empty.hidden=true;status.textContent="Search or choose a filter to load releases.";});
 [q,m,v,dt].forEach(x=>x.addEventListener("input",requestReleases));
 status.textContent="Search or choose a filter to load releases.";
 out.replaceChildren();empty.hidden=true;
 if(params.get("q")||params.get("date"))requestReleases();
}

/* Anniversary calendar: date-only calculations, preserving platform, territory and milestone identity. */
const aq=$("#anniversary-query"),am=$("#anniversary-medium"),av=$("#anniversary-view"),ad=$("#anniversary-date");
const aout=$("#anniversary-results"),aempty=$("#anniversary-empty"),astatus=$("#anniversary-status"),arange=$("#anniversary-range-label");
if(aq&&aout&&ad){
 let anniversaryRecords=[],anniversaryRequested=false,anniversaryLoaded=false,anniversaryLoading=false;
 if(params.get("q"))aq.value=params.get("q");
 if(/^\\d{4}-\\d{2}-\\d{2}$/.test(params.get("date")||""))ad.value=params.get("date");
 const requestAnniversaries=()=>{
  anniversaryRequested=true;
  if(anniversaryLoaded){renderAnniversaries();return}
  if(anniversaryLoading)return;
  anniversaryLoading=true;astatus.textContent="Loading milestones for your selected view…";
  fetch("/data/media-calendar/v1/anniversaries.json").then(r=>{if(!r.ok)throw Error("Anniversary data unavailable");return r.json()})
   .then(data=>{anniversaryRecords=(data.records||[]).filter(publicEligible);anniversaryLoaded=true;if(anniversaryRequested)renderAnniversaries()})
   .catch(()=>{astatus.textContent="Anniversary records could not be loaded.";aempty.hidden=false})
   .finally(()=>{anniversaryLoading=false});
 };
 const ages=()=>$(".anniversary-age:checked").map(x=>x.value);
 const leap=y=>y%4===0&&(y%100!==0||y%400===0);
 const sourceYear=r=>{const raw=r.originalReleaseDate||r.original_release_date||r.originalReleaseYear||r.original_release_year;const n=Number(String(raw||"").slice(0,4));return Number.isInteger(n)&&n>0?n:null};
 const milestoneDate=(r,targetYear)=>{
  const original=r.originalReleaseDate||r.original_release_date||"";
  if(!/^\d{4}-\d{2}-\d{2}$/.test(original))return null;
  const month=Number(original.slice(5,7)),day=Number(original.slice(8,10));
  return localKey(new Date(targetYear,month-1,month===2&&day===29&&!leap(targetYear)?28:day,12));
 };
 const publicEligible=r=>{
  const verification=String(r.verificationStatus||r.verification_status||r.verification||"").toLowerCase();
  return ["confirmed","corroborated"].includes(verification)&&Array.isArray(r.sources)&&r.sources.length>0&&!!sourceYear(r);
 };
 const ageSelected=age=>{if(age<10||age%10!==0)return false;const chosen=ages();return age>=70?chosen.includes("70+"):chosen.includes(String(age))};
 const bounds=()=>{
  const d=parseDate(ad.value||"2027-01-01");let a=new Date(d),b=new Date(d);
  if(av.value==="week"){a=weekStart(d);b=new Date(a);b.setDate(b.getDate()+6)}
  if(av.value==="month"){a=new Date(d.getFullYear(),d.getMonth(),1,12);b=new Date(d.getFullYear(),d.getMonth()+1,0,12)}
  if(av.value==="year"){a=new Date(d.getFullYear(),0,1,12);b=new Date(d.getFullYear(),11,31,12)}
  return{a,b,start:localKey(a),end:localKey(b),year:d.getFullYear()};
 };
 const label=b=>av.value==="day"?fmt(b.a):av.value==="week"?fmt(b.a)+" – "+fmt(b.b):av.value==="month"?b.a.toLocaleDateString("en-US",{month:"long",year:"numeric"}):String(b.year);
 function renderAnniversaries(){
  const b=bounds();arange.textContent=label(b);
  const term=aq.value.trim().toLowerCase(),medium=am.value,selected=ages();
  const list=anniversaryRecords.map(r=>({record:r,age:b.year-sourceYear(r),date:milestoneDate(r,b.year)}))
   .filter(x=>ageSelected(x.age)&&(!medium||x.record.medium===medium)&&(!term||[x.record.title,x.record.medium,x.record.subtype,x.record.dateType,x.record.date_type,x.record.platform,x.record.territory,x.record.creator,x.record.publisher,x.record.summary].join(" ").toLowerCase().includes(term)))
   .filter(x=>av.value==="year"?(x.date===null||!!x.date):!!x.date&&x.date>=b.start&&x.date<=b.end)
   .sort((x,y)=>(x.date||"9999-99-99").localeCompare(y.date||"9999-99-99")||String(x.record.title).localeCompare(String(y.record.title)));
  $("#anniversary-total").textContent=anniversaryRecords.length;
  astatus.textContent=list.length+" milestone(s) · "+label(b)+(selected.length?" · "+selected.length+" age filters active":" · no age filters selected");
  aout.replaceChildren();aempty.hidden=!!list.length;let last="";
  list.forEach(({record:r,age,date})=>{
   const group=date||"year-only";
   if(group!==last){last=group;aout.append(el("h3","calendar-day-heading",date?fmt(parseDate(date)):"Year-level milestones — exact date not established"))}
   const card=el("article","release-card anniversary-card"),meta=el("div","release-meta");
   meta.append(el("span","release-medium",r.medium||"Anniversary"),el("span","release-subtype",age+"-year anniversary"));
   if(r.subtype)meta.append(el("span","release-subtype",r.subtype));
   if(r.dateType||r.date_type)meta.append(el("span","release-subtype",r.dateType||r.date_type));
   card.append(meta,el("h3","",r.title||"Untitled milestone"),el("p","release-summary",r.summary||""));
   const details=el("div","release-details");
   addDetail(details,"Original date",r.originalReleaseDate||r.original_release_date||sourceYear(r));
   addDetail(details,"Territory",Array.isArray(r.territories)?r.territories.join(", "):r.territory);
   addDetail(details,"Platform / service",r.platform||r.service);
   addDetail(details,"Creator / publisher",r.creator||r.publisher);
   card.append(details);
   const foot=el("div","release-footer");foot.append(el("span","verification-status",String(r.verificationStatus||r.verification_status).replace(/_/g," ")));
   const links=el("div","release-sources");
   r.sources.forEach((source,i)=>{const url=safeUrl(typeof source==="string"?source:(source.url||source.uri));if(!url)return;const a=el("a","",typeof source==="object"?(source.label||source.title||"Source"):(i?"Additional source":"Source"));a.href=url;a.target="_blank";a.rel="noopener noreferrer";links.append(a)});
   foot.append(links);card.append(foot);
   if(r.relatedLinks?.length){const rel=el("div","release-related");rel.append(el("span","","TPP connections: "));r.relatedLinks.forEach(item=>{const url=safeUrl(item.href||item.url);if(!url)return;const a=el("a","",item.label||item.title||"Related TPP record");a.href=url;rel.append(a)});card.append(rel)}
   aout.append(card);
  });
  if(!list.length&&anniversaryRecords.length){aempty.querySelector("h3").textContent="No matching anniversaries";aempty.querySelector("p").textContent=av.value==="year"?"No verified milestones match this year and filter combination.":"No exact-date milestones match this date range. Year-only records appear only in the year view."}
  else if(!anniversaryRecords.length){aempty.querySelector("h3").textContent="No verified anniversary entries yet";aempty.querySelector("p").textContent="Historical entries will appear only after their original milestone date, date type, territory and supporting evidence meet the publication standard. Year-only records stay in the year view; no month or day is invented."}
 }
 function moveAnniversary(n){const d=parseDate(ad.value||"2027-01-01");if(av.value==="day")d.setDate(d.getDate()+n);else if(av.value==="week")d.setDate(d.getDate()+7*n);else if(av.value==="month")d.setMonth(d.getMonth()+n);else d.setFullYear(d.getFullYear()+n);ad.value=localKey(d)}
 $("#anniversary-prev")?.addEventListener("click",()=>{moveAnniversary(-1);requestAnniversaries()});
 $("#anniversary-next")?.addEventListener("click",()=>{moveAnniversary(1);requestAnniversaries()});
 $("#anniversary-today")?.addEventListener("click",()=>{ad.value=today;requestAnniversaries()});
 $("#anniversary-clear")?.addEventListener("click",()=>{aq.value="";am.value="";av.value="year";ad.value=new Date().getFullYear()+"-12-21";$(".anniversary-age").forEach(x=>x.checked=true);anniversaryRequested=false;aout.replaceChildren();aempty.hidden=true;astatus.textContent="Search or choose a filter to load anniversaries.";});
 [aq,am,av,ad,...$(".anniversary-age")].forEach(x=>x.addEventListener("input",requestAnniversaries));
 astatus.textContent="Search or choose a filter to load anniversaries.";
 aout.replaceChildren();aempty.hidden=true;
 if(params.get("view")==="anniversaries"&&(params.get("q")||params.get("date")))requestAnniversaries();
}
$$(".calendar-tab").forEach(btn=>btn.addEventListener("click",()=>{
 $$(".calendar-tab").forEach(x=>{const on=x===btn;x.classList.toggle("is-active",on);x.setAttribute("aria-selected",String(on))});
 $("#release-panel").hidden=btn.dataset.panel!=="releases";$("#anniversary-panel").hidden=btn.dataset.panel!=="anniversaries";
}));
if(params.get("view")==="anniversaries")$("#anniversaries-tab")?.click();
})();