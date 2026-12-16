(()=>{
const root=document.getElementById("constellation-entries");
const status=document.getElementById("constellation-status");
const search=document.getElementById("registry-search");
const categoryRoot=document.getElementById("registry-categories");
if(!root||!status||!search||!categoryRoot)return;

const CATEGORY_ORDER=["People","Organizations","Works & Publications","Characters","Projects","Research Collections"];
const CATEGORY_BY_TYPE={
 "Person":"People",
 "Organization":"Organizations",
 "Source / Publication":"Works & Publications",
 "Character":"Characters",
 "Project":"Projects",
 "Atlas":"Research Collections",
 "Research Cluster":"Research Collections"
};
const VERIFIED_PATHS=new Set([
 "/alpha-clash-tcg-atlas.html",
 "/comics-creators-atlas.html",
 "/rippaverse-atlas.html",
 "/dick-tracy-atlas.html",
 "/editorial-web.html",
 "/research.html",
 "/nodes/chester-gould.html",
 "/nodes/dc-studios.html",
 "/nodes/infinite-horizons-arcade.html",
 "/nodes/infinite-realities-comics.html",
 "/nodes/for-canon-sake.html",
 "/nodes/rippaverse.html"
]);
const ROUTE_ALIASES={
 "/alpha-clash-tcg-atlas":"/alpha-clash-tcg-atlas.html",
 "/comics-creators-atlas":"/comics-creators-atlas.html",
 "/rippaverse-atlas":"/rippaverse-atlas.html",
 "/dick-tracy-atlas":"/dick-tracy-atlas.html",
 "/editorial-web":"/editorial-web.html",
 "/research":"/research.html"
};
const norm=value=>String(value||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase();
let records=[];
let nodesById=new Map();
let aliasesByNode=new Map();
let anchorIds=new Set();
let activeCategory="All";
let activeQuery="";

function resolveRoute(raw){
 if(typeof raw!=="string"||!raw.startsWith("/"))return null;
 const hashAt=raw.indexOf("#");
 const sourcePath=hashAt<0?raw:raw.slice(0,hashAt);
 const fragment=hashAt<0?"":raw.slice(hashAt+1);
 const path=ROUTE_ALIASES[sourcePath]||sourcePath;
 if(!VERIFIED_PATHS.has(path))return null;
 if(fragment&&!(path==="/research.html"&&fragment==="atlases")&&!anchorIds.has(fragment))return null;
 return path+(fragment?"#"+fragment:"");
}
function categoryFor(record){return CATEGORY_BY_TYPE[record.entryType]||"Unclassified";}
function searchText(record){
 const linked=(record.editorialWebIds||[]).map(id=>{
  const node=nodesById.get(id);
  return node?[node.name,...(aliasesByNode.get(id)||[])].join(" "):"";
 }).join(" ");
 return norm([record.title,record.entryType,record.publicSummary,record.status,record.id,linked].join(" "));
}
function makeLink(href,label){
 const link=document.createElement("a");
 link.href=href;
 link.textContent=label;
 return link;
}
function renderCategories(){
 categoryRoot.replaceChildren();
 const counts=new Map(CATEGORY_ORDER.map(category=>[category,0]));
 records.forEach(record=>{
  const category=categoryFor(record);
  if(counts.has(category))counts.set(category,counts.get(category)+1);
 });
 const all=document.createElement("button");
 all.type="button";
 all.className="registry-category-button";
 all.dataset.category="All";
 all.setAttribute("aria-pressed",String(activeCategory==="All"));
 all.append(document.createTextNode("All records "));
 const allCount=document.createElement("span");
 allCount.className="registry-category-count";
 allCount.textContent=String(records.length);
 all.append(allCount);
 all.addEventListener("click",()=>setCategory("All"));
 categoryRoot.append(all);
 CATEGORY_ORDER.forEach(category=>{
  const count=counts.get(category)||0;
  const button=document.createElement("button");
  button.type="button";
  button.className="registry-category-button";
  button.dataset.category=category;
  button.disabled=count===0;
  button.setAttribute("aria-pressed",String(activeCategory===category));
  button.append(document.createTextNode(category+" "));
  const number=document.createElement("span");
  number.className="registry-category-count";
  number.textContent=String(count);
  button.append(number);
  button.addEventListener("click",()=>setCategory(category));
  categoryRoot.append(button);
 });
}
function setCategory(category){
 activeCategory=category;
 categoryRoot.querySelectorAll("button").forEach(button=>{
  button.setAttribute("aria-pressed",String(button.dataset.category===activeCategory));
 });
 render();
}
function render(){
 const rows=records.filter(record=>{
  const category=categoryFor(record);
  return (activeCategory==="All"||category===activeCategory)&&(!activeQuery||searchText(record).includes(activeQuery));
 }).sort((a,b)=>{
  const ca=CATEGORY_ORDER.indexOf(categoryFor(a));
  const cb=CATEGORY_ORDER.indexOf(categoryFor(b));
  return (ca-cb)||a.title.localeCompare(b.title);
 });
 root.replaceChildren();
 root.hidden=false;
 status.textContent="Showing "+rows.length+" of "+records.length+" public records"+(activeCategory==="All"?"":" · "+activeCategory);
 if(!rows.length){
  const empty=document.createElement("p");
  empty.className="registry-empty";
  empty.textContent="No public Registry records match this search. Try another name, alias or collection.";
  root.append(empty);
  return;
 }
 rows.forEach(record=>{
  const card=document.createElement("article");
  card.className="registry-card";
  const meta=document.createElement("div");
  meta.className="registry-card-meta";
  const category=document.createElement("span");
  category.className="registry-card-category";
  category.textContent=categoryFor(record);
  const type=document.createElement("span");
  type.className="registry-card-type";
  type.textContent=record.entryType||"Record";
  meta.append(category,type);
  const heading=document.createElement("h3");
  heading.textContent=record.title;
  const summary=document.createElement("p");
  summary.className="registry-card-summary";
  summary.textContent=record.publicSummary||"A public Registry record. Further description is not currently available.";
  const actions=document.createElement("div");
  actions.className="registry-card-actions";
  const primaryRoute=resolveRoute(record.publicRoute);
  if(primaryRoute){
   const atlasIndex=record.entryType==="Atlas"&&primaryRoute==="/research.html#atlases";
   actions.append(makeLink(primaryRoute,atlasIndex?"View Atlas project status →":record.entryType==="Atlas"?"Open Atlas framework →":"Open canonical record →"));
   if(record.entryType==="Atlas"){
    const note=document.createElement("span");
    note.className="registry-unresolved";
    note.textContent=atlasIndex?"Project index · dedicated Atlas page not yet published":"Framework page · research content not yet loaded";
    actions.append(note);
   }
  }else{
   const unresolved=document.createElement("span");
   unresolved.className="registry-unresolved";
   unresolved.textContent="Canonical destination under review · record retained";
   actions.append(unresolved);
  }
  const related=[];
  (record.editorialWebIds||[]).forEach(id=>{
   const node=nodesById.get(id);
   const anchor="node-"+id;
   const href="/editorial-web.html#"+anchor;
   if(node&&anchorIds.has(anchor)&&href!==primaryRoute)related.push({href,label:node.name||id});
  });
  if(related.length){
   const wrap=document.createElement("div");
   wrap.className="registry-related";
   const label=document.createElement("span");
   label.className="registry-related-label";
   label.textContent="Explore in the Editorial Web";
   wrap.append(label);
   related.forEach(item=>wrap.append(makeLink(item.href,item.label)));
   actions.append(wrap);
  }
  card.append(meta,heading,summary,actions);
  root.append(card);
 });
}
async function fetchJson(path){
 const response=await fetch(path,{cache:"no-cache",credentials:"same-origin"});
 if(!response.ok)throw new Error("Unable to load "+path);
 return response.json();
}
async function load(){
 try{
  const [entryData,nodeData,aliasData,editorialResponse]=await Promise.all([
   fetchJson("/data/constellation/v0.3/entries.json"),
   fetchJson("/data/editorial-web/v1/nodes.json"),
   fetchJson("/data/editorial-web/v1/aliases.json"),
   fetch("/editorial-web.html",{cache:"no-cache",credentials:"same-origin"})
  ]);
  if(!editorialResponse.ok)throw new Error("Editorial Web route unavailable");
  const editorialHtml=await editorialResponse.text();
  const editorialDocument=new DOMParser().parseFromString(editorialHtml,"text/html");
  anchorIds=new Set(Array.from(editorialDocument.querySelectorAll("[id]")).map(element=>element.id));
  const rawRecords=Array.isArray(entryData.records)?entryData.records:[];
  const ids=rawRecords.map(record=>record.id);
  if(!rawRecords.length||ids.some(id=>!id)||new Set(ids).size!==ids.length)throw new Error("Registry record identity check failed");
  records=rawRecords;
  nodesById=new Map((Array.isArray(nodeData.records)?nodeData.records:[]).map(node=>[node.id,node]));
  aliasesByNode=new Map();
  (Array.isArray(aliasData.records)?aliasData.records:[]).forEach(alias=>{
   if(alias.verificationStatus!=="Verified"||!alias.canonicalNodeId||!alias.alias)return;
   const current=aliasesByNode.get(alias.canonicalNodeId)||[];
   current.push(alias.alias);
   aliasesByNode.set(alias.canonicalNodeId,current);
  });
  renderCategories();
  render();
 }catch(error){
  status.textContent="The public Registry sources could not be verified. No unverified results are displayed.";
  root.replaceChildren();
  root.hidden=true;
  categoryRoot.replaceChildren();
 }
}
search.addEventListener("input",()=>{activeQuery=norm(search.value.trim());render();});
load();
})();