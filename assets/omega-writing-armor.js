(() => {
  "use strict";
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
  const clear = document.getElementById("studios-clear");
  const count = document.getElementById("studios-count");
  const empty = document.getElementById("studios-empty");
  const cards = Array.from(document.querySelectorAll("[data-studio-card]"));
  if (input && cards.length) {
    const normalize = value => String(value || "").normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();
    const update = () => {
      const query = normalize(input.value.trim());
      let visible = 0;
      cards.forEach(card => {
        const haystack = normalize((card.dataset.studioSearch || "") + " " + card.textContent);
        const match = !query || haystack.includes(query);
        card.hidden = !match;
        if (match) visible++;
      });
      if (count) count.textContent = query ? "SHOWING " + visible + " OF " + cards.length + " STUDIOS RESOURCES" : cards.length + " STUDIOS RESOURCES";
      if (empty) empty.hidden = visible !== 0;
    };
    input.addEventListener("input", update);
    clear?.addEventListener("click", () => { input.value = ""; update(); input.focus(); });
    update();
  }
})();