(() => {
  "use strict";
  const sharedNav=[
    ["home","Home","/index.html"],["stories","Story Archive","/archive.html"],
    ["research","Research & Atlas Directory","/research.html"],["constellation","Constellation Registry","/constellation.html"],
    ["editorial-web","Editorial Web","/editorial-web.html"],["image-vault","Image Vault","/image-vault.html"],
    ["studios","TPP Studios","/projects.html"],["about","About & Contact","/about.html"],
    ["discover","Discover","/discover.html"],["calendar","Media Calendar","/calendar.html"],
    ["throne-room","Throne Room","/throne-room.html"],["services","Services","/services.html"],
    ["portfolio","Portfolio","/portfolio/corbin-shanklin/"]
  ];
  const sharedFooter=[...sharedNav.slice(0,7),["campaign-spotlight","Campaign Spotlight","/campaign-spotlight.html"],...sharedNav.slice(7)];
  const path=window.location.pathname.replace(/\/+$/, "")||"/";
  const routeMap={"/":"home","/index.html":"home","/archive.html":"stories","/research.html":"research","/atlas.html":"research","/constellation.html":"constellation","/editorial-web.html":"editorial-web","/image-vault.html":"image-vault","/projects.html":"studios","/tpp-studios.html":"studios","/about.html":"about","/contact.html":"about","/discover.html":"discover","/calendar.html":"calendar","/throne-room.html":"throne-room","/services.html":"services","/portfolio/corbin-shanklin/":"portfolio"};
  const active=routeMap[path]||(path.startsWith("/omega-writing-armor")?"studios":null);
  const sharedPrimary=document.getElementById("primary-nav");
  if(sharedPrimary)sharedPrimary.replaceChildren(...sharedNav.map(([key,label,href])=>{const a=document.createElement("a");a.href=href;a.textContent=label;if(key===active)a.setAttribute("aria-current","page");return a;}));
  document.querySelectorAll('footer nav[aria-label="Footer navigation"]').forEach(nav=>nav.replaceChildren(...sharedFooter.map(([key,label,href])=>{const a=document.createElement("a");a.href=href;a.textContent=label;return a;})));
  const menuButton = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");
  if (menuButton && primaryNav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      primaryNav.classList.toggle("open", open);
    });
    primaryNav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        menuButton.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("open");
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        menuButton.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("open");
        menuButton.focus();
      }
    });
  }

  document.addEventListener("click", async event => {
    const button = event.target.closest("[data-copy-target]");
    if (!button) return;
    const target = document.getElementById(button.dataset.copyTarget);
    const status = document.getElementById(button.dataset.copyStatus || "");
    if (!target) return;
    const value = target.value || target.textContent || "";
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      target.focus();
      target.select();
      try { copied = document.execCommand("copy"); } catch (_) {}
      target.setSelectionRange(0, 0);
    }
    if (status) status.textContent = copied ? "Template copied. Paste it into your working document." : "Select the template text and copy it manually.";
    button.textContent = copied ? "Copied" : "Select to copy";
    window.setTimeout(() => { button.textContent = "Copy template"; }, 1800);
  });

  const input = document.getElementById("studios-query");
  const form = document.getElementById("studios-search-form");
  const clear = document.getElementById("studios-clear");
  const count = document.getElementById("studios-count");
  const empty = document.getElementById("studios-empty");
  const cards = Array.from(document.querySelectorAll("[data-studio-card]"));
  if (input && cards.length) {
    const normalize = value => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) input.value = params.get("q");
    const update = () => {
      const query = normalize(input.value.trim());
      const terms = query ? query.split(/\s+/).filter(Boolean) : [];
      let visible = 0;
      cards.forEach(card => {
        const haystack = normalize((card.dataset.studioSearch || "") + " " + card.textContent);
        const match = terms.every(term => haystack.includes(term));
        card.hidden = !match;
        if (match) visible++;
      });
      if (count) count.textContent = query ? "SHOWING " + visible + " OF " + cards.length + " STUDIOS RESOURCES" : cards.length + " STUDIOS RESOURCES";
      if (empty) empty.hidden = visible !== 0;
      const next = new URLSearchParams(window.location.search);
      if (input.value.trim()) next.set("q", input.value.trim()); else next.delete("q");
      const queryString = next.toString();
      window.history.replaceState({}, "", window.location.pathname + (queryString ? "?" + queryString : "") + window.location.hash);
    };
    form?.addEventListener("submit", event => { event.preventDefault(); update(); });
    input.addEventListener("input", update);
    clear?.addEventListener("click", () => { input.value = ""; update(); input.focus(); });
    update();
  }
})();