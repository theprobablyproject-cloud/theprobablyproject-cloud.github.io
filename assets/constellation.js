(()=>{"use strict";
const root=document.getElementById("constellation-results"),status=document.getElementById("constellation-status"),healthNode=document.getElementById("constellation-source-health"),form=document.getElementById("registry-form"),search=document.getElementById("registry-search"),collection=document.getElementById("registry-collection");
if(!root||!status||!form||!search||!collection)return;
const norm=v=>String(v||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const params=new URLSearchParams(location.search);search.value=params.get("q")||"";
let records=[],health=[],nodeNames=new Map();
const safeHref=(href,base)=>{try{const u=new URL(href,base);return ["http:","https:"].includes(u.protocol)?u.href:null}catch{return null}};
const textOf=(el)=>el?el.textContent.replace(/\\s+/g," ").trim():"";
async function page(path){const r=await fetch(path,{cache:"no-cache"});if(!r.ok)throw Error(path+" HTTP "+r.status);return new DOMParser().parseFromString(await r.text(),"text/html");}
function cardRecord(card,source,kind,base){
 const heading=card.querySelector("h2,h3,h1"),title=textOf(heading);if(!title)return null;
 const summary=[...card.querySelectorAll("p")].filter(p=>!p.classList.contains("card-code")&&!p.classList.contains("atlas-card-code")).map(textOf).filter(Boolean).join(" ");
 const links=[...card.querySelectorAll("a[href]")].map(a=>({href:a.getAttribute("href"),label:textOf(a)})).filter(a=>a.href);
 let href=links[0]?.href||base;
 if(source==="Image Vault"){href="/image-vault.html?q="+encodeURIComponent(title);}
 const meta=[card.dataset.category,card.dataset.subcategory,card.dataset.categories,card.dataset.status,card.dataset.type,card.dataset.search,card.querySelector("img")?.alt].filter(Boolean).join(" ");
 return {id:source.toLowerCase().replace(/[^a-z]+/g,"-")+":"+(card.id||norm(title)),collection:source,kind,title,summary,href:safeHref(href,location.origin),meta:[textOf(card.querySelector(".card-code")),card.dataset.category,card.dataset.subcategory,card.dataset.categories,card.dataset.status].filter(Boolean).join(" · "),searchText:norm([title,summary,textOf(card),meta,...links.map(x=>x.label)].join(" "))};
}
function addCards(doc,selector,source,kind,base,templateId){const cards=[...doc.querySelectorAll(selector)];if(templateId){const template=doc.getElementById(templateId);if(template?.content)cards.push(...template.content.querySelectorAll(".path-card"));}const out=[],seen=new Set();for(let i=0;i<cards.length;i++){const card=cards[i],r=cardRecord(card,source,kind,base);if(!r?.href)continue;if(source==="Image Vault")r.id+=":"+i;const key=source==="Image Vault"?r.id:r.href;if(!seen.has(key)){seen.add(key);out.push(r);}}return out;}
async function loadArchive(){const d=await page("/archive.html"),template=d.getElementById("archive-directory-source"),cards=template?.content?[...template.content.querySelectorAll(".path-card")]:[],out=[],seen=new Set();for(const card of cards){const heading=textOf(card.querySelector("h2,h3")),summary=[...card.querySelectorAll("p")].filter(p=>!p.classList.contains("card-code")).map(textOf).filter(Boolean).join(" "),links=[...card.querySelectorAll("a[href^=\"/stories/\"]")];links.forEach((link,i)=>{const href=safeHref(link.getAttribute("href"),location.origin);if(!href)return;const canonicalPath=new URL(href).pathname;if(seen.has(canonicalPath))return;seen.add(canonicalPath);const canonicalHref=safeHref(canonicalPath,location.origin);const title=i===0&&heading?heading:textOf(link).replace(/[→←]+/g,"").trim();out.push({id:"story:"+canonicalPath,collection:"Story Archive",kind:"Article",title,summary,href:canonicalHref,meta:textOf(card.querySelector(".card-code")),searchText:norm([title,summary,textOf(card.querySelector("h2,h3")),textOf(link),textOf(card.querySelector(".card-code"))].join(" "))});});}return Promise.all(out.map(async r=>{try{const d=await page(r.href),main=d.querySelector("main")||d.body,bodyText=textOf(main),pageTitle=textOf(d.querySelector("h1"))||r.title,description=d.querySelector("meta[name=\"description\"]")?.content||r.summary;return {...r,title:pageTitle,summary:description,searchText:norm([r.searchText,pageTitle,description,bodyText].join(" "))};}catch{return r;}}));}
async function loadAtlas(){const d=await page("/atlas.html");let cards=addCards(d,".atlas-result-card, #atlas-directory-source .path-card","Atlas Directory","Atlas","/atlas.html","atlas-directory-source");return cards;}
async function loadEditorial(){const [d,n,a,c]=await Promise.all([page("/editorial-web.html"),fetch("/data/editorial-web/v1/nodes.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Editorial nodes unavailable");return r.json()}),fetch("/data/editorial-web/v1/aliases.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Editorial aliases unavailable");return r.json()}),fetch("/data/editorial-web/v1/connections.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Editorial connections unavailable");return r.json()})]);
 const cards=addCards(d,"#editorial-grid .path-card, #editorial-record-source .path-card","Editorial Web","Research Node","/editorial-web.html","editorial-record-source");
 const byId=new Map(cards.map(x=>[x.id.split(":").pop(),x]));
 const nodeById=new Map((n.records||[]).filter(x=>x.verificationStatus==="Verified").map(x=>[x.id,x]));
 for(const alias of a.records||[]){if(alias.verificationStatus!=="Verified")continue;const node=nodeById.get(alias.canonicalNodeId);if(!node)continue;const r=byId.get(node.id);if(r)r.searchText=norm(r.searchText+" "+alias.alias+" "+(alias.scope||""));}
 for(const edge of c.records||[]){if(edge.verificationStatus!=="Verified"||edge.status!=="Active")continue;const from=nodeById.get(edge.from),to=nodeById.get(edge.to);for(const [own,other] of [[from,to],[to,from]]){if(!own||!other)continue;const r=byId.get(own.id);if(r)r.relatedSearchText=norm((r.relatedSearchText||"")+" "+other.name+" "+edge.label+" "+edge.relationshipType);}}
 return cards;
}
async function loadImages(){const d=await page("/image-vault.html");return addCards(d,".vault-card","Image Vault","Image","/image-vault.html");}
async function loadCalendar(){
 const response=await fetch("/data/media-calendar/v1/universal-search-index.json",{cache:"no-cache"});
 if(!response.ok)throw Error("Media Calendar search projection unavailable");
 const data=await response.json();
 if(!Array.isArray(data.records)||data.recordCount!==data.records.length)throw Error("Media Calendar search projection failed its count check");
 const out=[];
 for(const x of data.records){
  if(x.recordType==="release"){
   out.push({id:"calendar-release:"+x.id,collection:"Media Calendar",kind:"Release",title:x.title,summary:x.summary||"",href:"https://theprobablyproject-cloud.github.io/calendar.html?date="+encodeURIComponent(x.date||"")+"&q="+encodeURIComponent(x.title||""),date:x.date,meta:[x.medium,x.publisher,x.platform,x.territory,x.verification].filter(Boolean).join(" · "),searchText:norm([x.title,x.summary,x.medium,x.subtype,x.publisher,x.platform,x.format,x.territory,x.verification].join(" "))});
  }else if(x.recordType==="anniversary"){
   const original=x.originalReleaseDate||x.originalReleaseYear||"";
   const sourceYear=Number(String(original).slice(0,4)),validYear=Number.isInteger(sourceYear)&&sourceYear>0;
   const currentYear=new Date().getFullYear(),age=validYear?Math.max(10,Math.ceil((currentYear-sourceYear)/10)*10):10,targetYear=validYear?sourceYear+age:currentYear+10;
   const exactDate=typeof original==="string"&&original.length===10&&original[4]==="-"&&original[7]==="-";
   const targetDate=exactDate?targetYear+String(original).slice(4):targetYear+"-01-01";
   out.push({id:"calendar-anniversary:"+x.id,collection:"Media Calendar",kind:"Anniversary",title:x.title,summary:x.summary||"",href:"https://theprobablyproject-cloud.github.io/calendar.html?view=anniversaries&date="+encodeURIComponent(targetDate)+"&q="+encodeURIComponent(x.title||""),date:age+"-year anniversary · "+targetYear,meta:[x.medium,x.creator||x.publisher,x.territory,x.verificationStatus].filter(Boolean).join(" · "),searchText:norm([x.title,x.summary,x.medium,x.subtype,x.dateType,x.territory,(x.territories||[]).join(" "),x.creator,x.publisher,x.verificationStatus].join(" "))});
  }
 }
 return out;
}
function render(){
 const q=norm(search.value),tokens=q.split(" ").filter(Boolean),selected=collection.value;
 const matches=records.map(r=>{const direct=!tokens.length||tokens.every(t=>r.searchText.includes(t));const related=!!tokens.length&&r.collection==="Editorial Web"&&tokens.every(t=>(r.searchText+" "+(r.relatedSearchText||"")).includes(t));return {...r,matchType:direct?"direct":related?"related":""};}).filter(r=>(!selected||r.collection===selected)&&!!r.matchType);
 root.replaceChildren();root.hidden=true;
 const counts=new Map();for(const r of matches)counts.set(r.collection,(counts.get(r.collection)||0)+1);
 if(!q&&!selected){status.textContent="Search across the Story Archive, Atlas Directory, Editorial Web, Image Vault and Media Calendar. Choose a collection to narrow results.";sync();return;}
 if(!matches.length){status.textContent="No matching results across the connected collections. Try another term or collection.";root.hidden=false;const p=document.createElement("p");p.className="registry-empty";p.textContent="No results found. Try a broader subject or remove a filter.";root.append(p);sync();return;}
 for(const source of ["Story Archive","Atlas Directory","Editorial Web","Image Vault","Media Calendar"]){
  const group=matches.filter(r=>r.collection===source).sort((a,b)=>a.matchType===b.matchType?a.title.localeCompare(b.title):a.matchType==="direct"?-1:1);if(!group.length)continue;
  const section=document.createElement("section");section.className="registry-group";const h=document.createElement("h2");h.className="registry-group-title";h.textContent=source+" ("+group.length+")";section.append(h);
  const grid=document.createElement("div");grid.className="registry-results-grid";
  for(const r of group){const card=document.createElement("article");card.className="registry-card";const meta=document.createElement("p");meta.className="registry-card-meta";meta.textContent=[r.kind,r.date,r.meta,r.matchType==="related"?"RELATED VIA VERIFIED CONNECTION":""].filter(Boolean).join(" · ");const h3=document.createElement("h3");h3.textContent=r.title;const p=document.createElement("p");p.className="registry-card-summary";p.textContent=r.summary;const a=document.createElement("a");a.href=r.href;a.textContent=source==="Image Vault"?"Find in Image Vault →":source==="Media Calendar"?"Open calendar result →":"Open "+source+" result →";card.append(meta,h3,p,a);grid.append(card);}
  section.append(grid);root.append(section);
 }
 root.hidden=false;status.textContent=matches.length+" results across "+counts.size+" of 5 collections.";sync();
}
function sync(){const u=new URL(location.href);if(search.value.trim())u.searchParams.set("q",search.value.trim());else u.searchParams.delete("q");if(collection.value)u.searchParams.set("collection",collection.value);else u.searchParams.delete("collection");history.replaceState(null,"",u);}
async function init(){
 const sources=[["Story Archive",loadArchive],["Atlas Directory",loadAtlas],["Editorial Web",loadEditorial],["Image Vault",loadImages],["Media Calendar",loadCalendar]];
 const settled=await Promise.allSettled(sources.map(async([name,fn])=>({name,items:await fn()})));
 for(let i=0;i<settled.length;i++){const x=settled[i];if(x.status==="fulfilled"){records.push(...x.value.items);health.push(x.value.name+": "+x.value.items.length+" indexed");}else{health.push(sources[i][0]+": unavailable");}}
 if(healthNode)healthNode.textContent=health.join(" · ");
 const requested=params.get("collection");if(requested&&[...collection.options].some(o=>o.value===requested))collection.value=requested;
 status.textContent="Universal search is ready across "+records.length+" indexed results. Enter a subject or choose a collection.";
 if(!records.length){status.textContent="Universal search could not connect to its source collections. No independent catalogue is available as a fallback.";return;}
 if(search.value.trim()||collection.value)render();
}
form.addEventListener("submit",e=>{e.preventDefault();render();});search.addEventListener("input",render);collection.addEventListener("change",render);
init();
})();