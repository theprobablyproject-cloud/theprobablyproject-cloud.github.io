const one=(selector,root=document)=>root.querySelector(selector);
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

function initNavigation(){
  const nav=one("#primary-nav");
  const toggle=one(".menu-toggle");
  const page=document.body.dataset.page;
  const activePage=page==="archive"?"stories":page==="projects"?"studios":page;
  const destinations=[
    {key:"home",label:"Home",href:"/index.html"},
    {key:"stories",label:"Story Archive",href:"/archive.html"},
    {key:"discover",label:"Discover",href:"/discover.html"},
    {key:"editorial-web",label:"Editorial Web",href:"/editorial-web.html"},
    {key:"constellation",label:"Constellation Registry",href:"/constellation.html"},
    {key:"image-vault",label:"Image Vault",href:"/image-vault.html"},
    {key:"studios",label:"TPP Studios",href:"/projects.html"},
    {key:"services",label:"Services",href:"/services.html"},
    {key:"calendar",label:"Media Calendar",href:"/calendar.html"},
    {key:"about",label:"About",href:"/about.html"}
  ];
  const footerDestinations=[
    ...destinations,
    {key:"editorial-web",label:"Editorial Web",href:"/editorial-web.html"},
    {key:"creators",label:"Creators",href:"/creators.html"},
    {key:"portfolio",label:"Portfolio",href:"/portfolio/corbin-shanklin/"},
    {key:"contact",label:"Contact",href:"mailto:theprobablyproject@gmail.com"}
  ];
  if(nav){
    nav.replaceChildren(...destinations.map(item=>{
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
  many(".global-search").forEach(form=>{
    form.action="/constellation.html";
    form.method="get";
    const input=one('input[name="q"]',form);
    if(input)input.placeholder="Search the site…";
  });
  if(!nav||!toggle)return;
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

function initYear(){
  const year=one("[data-current-year]");
  if(year)year.textContent=String(new Date().getFullYear());
}

initNavigation();
initYear();
