// RF Sentinel theme switch. Each page applies the saved theme before first paint with a tiny inline script in <head>;
// this file wires the toggle, remembers the choice per browser (when storage is available), follows a change made in
// another tab, and lets page scripts read colour tokens (maps, canvases) and redraw when the theme changes:
//   rsTheme.get() -> "dark" | "light"     rsTheme.token("--ink") -> "#eef1fb"
//   window.addEventListener("rs:themechange", (e) => redraw(e.detail.theme))
(() => {
  const KEY = "rf-sentinel-theme";
  const root = document.documentElement;
  const get = () => (root.dataset.theme === "light" ? "light" : "dark");
  const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();

  function sync() {
    const light = get() === "light";
    for (const el of document.querySelectorAll("[data-rs-theme-toggle]")) {
      el.setAttribute("aria-checked", String(light));
      el.title = light ? "Light theme is on: switch to dark" : "Dark theme is on: switch to light";
    }
  }

  function apply(theme, remember) {
    root.dataset.theme = theme === "light" ? "light" : "dark";
    if (remember) {
      try { localStorage.setItem(KEY, root.dataset.theme); } catch (e) { /* no storage: the choice lasts this page */ }
    }
    sync();
    window.dispatchEvent(new CustomEvent("rs:themechange", { detail: { theme: get() } }));
  }

  window.rsTheme = { get, token, set: (theme) => apply(theme, true) };
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-rs-theme-toggle]");
    if (el) apply(get() === "light" ? "dark" : "light", true);
  });
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) apply(e.newValue === "light" ? "light" : "dark", false);
  });
  // Sidebar tooltips: a link with aria-describedby (the commercial-edition items) shows that description on hover and
  // keyboard focus. One fixed-position box, so the sidebar's scrolling and clipping never cut it off.
  let tip = null;
  const tipFor = (t) => t && t.closest && t.closest(".rs-side a[aria-describedby]");
  function showTip(a) {
    const src = document.getElementById(a.getAttribute("aria-describedby"));
    if (!src) return;
    if (!tip) { tip = document.createElement("div"); tip.className = "rs-tip"; tip.setAttribute("aria-hidden", "true"); document.body.appendChild(tip); }
    tip.textContent = src.textContent;
    tip.hidden = false;
    const r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, side = r.right + 10 + w <= window.innerWidth - 8 && window.innerWidth >= 1200;
    const x = side ? r.right + 10 : Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    const y = side ? Math.min(Math.max(8, r.top + r.height / 2 - h / 2), window.innerHeight - h - 8) : r.bottom + 8;
    tip.style.left = `${Math.round(x)}px`;
    tip.style.top = `${Math.round(y)}px`;
  }
  const hideTip = () => { if (tip) tip.hidden = true; };
  document.addEventListener("mouseover", (e) => { const a = tipFor(e.target); if (a) showTip(a); else hideTip(); });
  document.addEventListener("focusin", (e) => { const a = tipFor(e.target); if (a) showTip(a); else hideTip(); });
  document.addEventListener("focusout", hideTip);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideTip(); });
  window.addEventListener("scroll", hideTip, true);

  function ready() {
    sync();
    // In the narrow top bar the page links scroll sideways: bring the current page's link into view.
    const nav = document.querySelector(".rs-nav"), cur = nav && nav.querySelector('[aria-current="page"]');
    if (nav && cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
