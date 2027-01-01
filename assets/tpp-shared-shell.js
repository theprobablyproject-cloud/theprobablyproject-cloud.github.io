/* TPP shared editorial shell — menu behavior aligned with the verified Home page. */
(() => {
  const button = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  const header = document.querySelector(".site-header");
  if (!button || !nav || !header) return;

  const setOpen = (open) => {
    button.setAttribute("aria-expanded", String(open));
    nav.dataset.open = String(open);
    const symbol = button.querySelector("span");
    if (symbol) symbol.textContent = open ? "−" : "＋";
  };

  button.addEventListener("click", () => {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (button.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
      setOpen(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus();
    }
  });
})();
