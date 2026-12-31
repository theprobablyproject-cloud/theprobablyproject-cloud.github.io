const one=(selector,root=document)=>root.querySelector(selector);
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

const primaryDestinations=[
  {key:"home",label:"Home",href:"/index.html"},
  {key:"stories",label:"Story Archive",href:"/archive.html"},
  {key:"research",label:"Research & Atlas Directory",href:"/research.html"},
  {key:"constellation",label:"Constellation Registry",href:"/constellation.html"},
  {key:"editorial-web",label:"Editorial Web",href:"/editorial-web.html"},
  {key:"image-vault",label:"Image Vault",href:"/image-vault.html"},
  {key:"studios",label:"TPP Studios",href:"/projects.html"},
  {key:"about",label:"About & Contact",href:"/about.html"},
  {key:"discover",label:"Discover",href:"/discover.html"},
  {key:"calendar",label:"Media Calendar",href:"/calendar.html"},
  {key:"throne-room",label:"Throne Room",href:"/throne-room.html"},
  {key:"services",label:"Services",href:"/services.html"},
  {key:"portfolio",label:"Portfolio",href:"/portfolio/corbin-shanklin/"}
];


const footerDestinations=[
  ...primaryDestinations.slice(0,7),
  {key:"campaign-spotlight",label:"Campaign Spotlight",href:"/campaign-spotlight.html"},
  ...primaryDestinations.slice(7)
];

function currentNavigationKey(){
  const path=window.location.pathname.replace(/\/+$/, "")||"/";
  const routes={
    "/":"home","/index.html":"home","/archive.html":"stories",
    "/research.html":"research","/atlas.html":"research",
    "/constellation.html":"constellation","/editorial-web.html":"editorial-web",
    "/image-vault.html":"image-vault","/projects.html":"studios","/tpp-studios.html":"studios",
    "/about.html":"about","/contact.html":"about","/discover.html":"discover",
    "/calendar.html":"calendar","/throne-room.html":"throne-room",
    "/services.html":"services","/portfolio/corbin-shanklin/":"portfolio"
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
    input.id="global-query";
    input.name="q";
    input.type="search";
    input.autocomplete="off";
    input.placeholder="Search the research catalogue…";
    const button=document.createElement("button");
    button.type="submit";
    button.textContent="Search";
    form.append(label,mark,input,button);
    header.append(form);
  }
  form.action="/constellation.html";
  form.method="get";
  form.setAttribute("role","search");
  const input=one('input[name="q"]',form);
  if(input){
    input.type="search";
    input.autocomplete="off";
    input.placeholder="Search the research catalogue…";
    if(!input.id)input.id="global-query";
  }
  if(input&&!one('label[for="'+input.id+'"]',form)){
    const label=document.createElement("label");
    label.className="visually-hidden";
    label.htmlFor=input.id;
    label.textContent="Search The Probably Project";
    form.prepend(label);
  }
  if(!one(".search-mark",form)){
    const mark=document.createElement("span");
    mark.className="search-mark";
    mark.setAttribute("aria-hidden","true");
    mark.textContent="Ω";
    form.insertBefore(mark,input);
  }
  if(!one('button[type="submit"]',form)){
    const button=document.createElement("button");
    button.type="submit";
    button.textContent="Search";
    form.append(button);
  }
}

function initNavigation(){
  const nav=one("#primary-nav");
  const toggle=one(".menu-toggle");
  const header=one(".site-header");
  const activePage=currentNavigationKey();

  if(header)ensureGlobalSearch(header);
  if(nav){
    nav.setAttribute("aria-label","Primary navigation");
    nav.replaceChildren(...primaryDestinations.map(item=>{
      const link=document.createElement("a");
      link.href=item.href;
      link.dataset.nav=item.key;
      link.textContent=item.label;
      if(item.key===activePage)link.setAttribute("aria-current","page");
      return link;
    }));
  }
  many('footer nav[aria-label="Footer navigation"]').forEach(footerNav=>{
    footerNav.replaceChildren(...footerDestinations.map(item=>{
      const link=document.createElement("a");
      link.href=item.href;
      link.textContent=item.label;
      return link;
    }));
  });
  many(".footer-note").forEach(note=>note.textContent="THE PROBABLY PROJECT · INDEPENDENT PUBLICATION");
  if(!nav||!toggle)return;

  toggle.setAttribute("aria-controls","primary-nav");
  toggle.setAttribute("aria-expanded","false");
  const close=()=>{
    toggle.setAttribute("aria-expanded","false");
    nav.classList.remove("open");
  };
  toggle.addEventListener("click",()=>{
    const open=toggle.getAttribute("aria-expanded")!=="true";
    toggle.setAttribute("aria-expanded",String(open));
    nav.classList.toggle("open",open);
    if(open)one("a",nav)?.focus();
  });
  nav.addEventListener("click",event=>{
    if(event.target.closest("a"))close();
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&toggle.getAttribute("aria-expanded")==="true"){
      close();
      toggle.focus();
    }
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
