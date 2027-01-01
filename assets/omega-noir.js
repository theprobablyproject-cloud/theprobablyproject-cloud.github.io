const one=(selector,root=document)=>root.querySelector(selector);
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

/* One shared destination registry drives every page header and footer.
   Existing public routes are retained; Atlas and Editorial Web are explicit. */
const primaryDestinations=[
  {key:"home",label:"Home",href:"/index.html"},
  {key:"stories",label:"Story Archive",href:"/archive.html"},
  {key:"discover",label:"Discover",href:"/discover.html"},
  {key:"research",label:"Research",href:"/research.html"},
  {key:"editorial-web",label:"Editorial Web",href:"/editorial-web.html"},
  {key:"atlas",label:"Atlas Directory",href:"/atlas.html"},
  {key:"constellation",label:"Constellation Registry",href:"/constellation.html"},
  {key:"image-vault",label:"Image Vault",href:"/image-vault.html"},
  {key:"studios",label:"TPP Studios",href:"/projects.html"},
  {key:"calendar",label:"Media Calendar",href:"/calendar.html"},
  {key:"services",label:"Services",href:"/services.html"},
  {key:"creators",label:"Creators",href:"/creators.html"},
  {key:"portfolio",label:"Portfolio",href:"/portfolio/corbin-shanklin/"},
  {key:"about",label:"About",href:"/about.html"},
  {key:"contact",label:"Contact",href:"mailto:theprobablyproject@gmail.com"}
];

const footerDestinations=primaryDestinations;

function currentNavigationKey(){
  const path=window.location.pathname.replace(/\/+$/,"")||"/";
  const routes={
    "/":"home","/index.html":"home",
    "/archive.html":"stories",
    "/research.html":"research",
    "/editorial-web.html":"editorial-web",
    "/atlas.html":"atlas",
    "/constellation.html":"constellation",
    "/image-vault.html":"image-vault",
    "/projects.html":"studios","/tpp-studios.html":"studios",
    "/calendar.html":"calendar",
    "/services.html":"services",
    "/creators.html":"creators",
    "/portfolio/corbin-shanklin/":"portfolio",
    "/about.html":"about","/contact.html":"contact",
    "/discover.html":"discover"
  };
  if(routes[path])return routes[path];
  if(path.startsWith("/stories/"))return "stories";
  if(path.startsWith("/nodes/"))return "editorial-web";
  return null;
}

function ensureGlobalSearch(header){
  let form=one(".global-search",header);
  if(!form){
    form=document.createElement("form");
    form.className="global-search";
    const label=document.createElement("label");
    label.className="visually-hidden";
    label.htmlFor="global-query";
    label.textContent="Search The Probably Project";
    const mark=document.createElement("span");
    mark.className="search-mark";
    mark.setAttribute("aria-hidden","true");
    mark.textContent="Ω";
    const input=document.createElement("input");
    input.id="global-query";input.name="q";input.type="search";
    input.autocomplete="off";input.placeholder="Search the research catalogue…";
    const button=document.createElement("button");
    button.type="submit";button.textContent="Search";
    form.append(label,mark,input,button);header.append(form);
  }
  form.action="/constellation.html";
  form.method="get";
  form.setAttribute("role","search");
  const input=one('input[name="q"]',form);
  if(input){
    input.type="search";input.autocomplete="off";
    input.placeholder="Search the research catalogue…";
    if(!input.id)input.id="global-query";
  }
  if(input&&!one('label[for="'+input.id+'"]',form)){
    const label=document.createElement("label");
    label.className="visually-hidden";label.htmlFor=input.id;
    label.textContent="Search The Probably Project";form.prepend(label);
  }
  if(!one(".search-mark",form)){
    const mark=document.createElement("span");
    mark.className="search-mark";mark.setAttribute("aria-hidden","true");
    mark.textContent="Ω";form.insertBefore(mark,input);
  }
  if(!one('button[type="submit"]',form)){
    const button=document.createElement("button");
    button.type="submit";button.textContent="Search";form.append(button);
  }
}

function buildLinks(container,destinations,activePage,includeCurrent){
  container.replaceChildren(...destinations.map(item=>{
    const link=document.createElement("a");
    link.href=item.href;link.dataset.nav=item.key;link.textContent=item.label;
    if(includeCurrent&&item.key===activePage)link.setAttribute("aria-current","page");
    return link;
  }));
}

function initNavigation(){
  const nav=one("#primary-nav");
  const toggle=one(".menu-toggle");
  const header=one(".site-header");
  const activePage=currentNavigationKey();

  if(header)ensureGlobalSearch(header);
  if(nav){
    nav.setAttribute("aria-label","Primary navigation");
    buildLinks(nav,primaryDestinations,activePage,true);
  }
  many('footer nav[aria-label="Footer navigation"]').forEach(footerNav=>{
    buildLinks(footerNav,footerDestinations,activePage,false);
  });
  many(".footer-note").forEach(note=>note.textContent="THE PROBABLY PROJECT · INDEPENDENT PUBLICATION");
  if(!nav||!toggle)return;

  nav.id="primary-nav";
  toggle.type="button";
  toggle.setAttribute("aria-controls","primary-nav");
  toggle.setAttribute("aria-haspopup","true");
  toggle.setAttribute("aria-expanded","false");
  toggle.textContent="Explore";
  nav.hidden=true;
  nav.classList.remove("open");

  const close=returnFocus=>{
    toggle.setAttribute("aria-expanded","false");
    nav.hidden=true;
    nav.classList.remove("open");
    header?.removeAttribute("data-menu-open");
    if(returnFocus)toggle.focus();
  };
  const open=()=>{
    nav.hidden=false;
    nav.classList.add("open");
    toggle.setAttribute("aria-expanded","true");
    header?.setAttribute("data-menu-open","true");
    one("a",nav)?.focus();
  };

  toggle.addEventListener("click",()=>{
    if(toggle.getAttribute("aria-expanded")==="true")close(false);
    else open();
  });
  nav.addEventListener("click",event=>{
    if(event.target.closest("a"))close(false);
  });
  document.addEventListener("click",event=>{
    if(toggle.getAttribute("aria-expanded")==="true"&&!header?.contains(event.target))close(false);
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&toggle.getAttribute("aria-expanded")==="true")close(true);
  });
}

function initThemeColor(){
  let meta=one('meta[name="theme-color"]');
  if(!meta){meta=document.createElement("meta");meta.name="theme-color";document.head.append(meta);}
  meta.content="#F4EBDD";
}
function initYear(){
  const year=one("[data-current-year]");
  if(year)year.textContent=String(new Date().getFullYear());
}
initThemeColor();
initNavigation();
initYear();
