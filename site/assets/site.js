// The docs site's own script: the search list, Replay on motion examples, the current "On this page" link and the
// block preview frame (its width buttons and height). The package's helpers (theme, tabs, copy, command, …) load
// beside it.

// Search: the command palette's options come from search.json; dist/js/command.js filters them and handles keys.
// A link with ?q= (the JSON-LD SearchAction) opens the palette with its query already filtered, once the options
// are in the list — command.js filters on the input event, which has to fire after they are appended.
const list = document.getElementById("site-search-list");
const searchQuery = new URLSearchParams(location.search).get("q");
if (list) {
  fetch("/search.json")
    .then((r) => r.json())
    .then((items) => {
      const frag = document.createDocumentFragment();
      items.forEach((item, i) => {
        const a = document.createElement("a");
        a.className = "menu-item";
        a.id = `site-opt-${i}`;
        a.href = item.u;
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");
        const title = document.createElement("span");
        title.textContent = item.t;
        const where = document.createElement("span");
        where.className = "menu-kbd";
        where.textContent = item.s;
        a.append(title, where);
        frag.append(a);
      });
      list.append(frag);
      if (searchQuery) {
        const palette = document.getElementById("site-search");
        if (palette instanceof HTMLDialogElement && !palette.open) palette.showModal();
        const input = palette?.querySelector('[role="combobox"]');
        if (input) {
          input.value = searchQuery;
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    });
}

// Replay: re-parsing a motion example's markup starts its animations again.
document.addEventListener("click", (e) => {
  const button = e.target instanceof Element ? e.target.closest(".site-replay") : null;
  const stage = button?.parentElement?.querySelector(".site-stage");
  if (!stage) return;
  stage.classList.add("site-replaying");
  const markup = stage.innerHTML;
  stage.innerHTML = markup;
});

// On this page: mark the heading nearest the top.
const tocLinks = [...document.querySelectorAll(".site-toc a")];
if (tocLinks.length && "IntersectionObserver" in window) {
  const byId = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of tocLinks) a.removeAttribute("aria-current");
        byId.get(entry.target.id)?.setAttribute("aria-current", "location");
      }
    },
    { rootMargin: "0px 0px -70% 0px" }
  );
  for (const id of byId.keys()) {
    const heading = document.getElementById(id);
    if (heading) seen.observe(heading);
  }
}

// Block preview: the frame takes its content's height (measured from a small start, so blocks sized in vh don't
// grow it without end), and the width buttons narrow it to a tablet or phone. An example is a whole page, so it
// keeps the height from site.css and scrolls inside.
const view = document.querySelector(".site-frame-view");
if (view instanceof HTMLIFrameElement) {
  const wrap = view.parentElement;
  const fit = (grow) => {
    const doc = view.contentDocument;
    if (!doc?.body || view.classList.contains("site-frame-tall")) return;
    if (!grow) view.style.blockSize = "20rem";
    const h = Math.min(doc.documentElement.scrollHeight, 6000);
    if (!grow || h > view.offsetHeight + 1) view.style.blockSize = `${h}px`;
  };
  const ready = () => {
    const doc = view.contentDocument;
    if (!doc) return;
    fit(false);
    doc.fonts?.ready.then(() => fit(false));
    doc.addEventListener("click", () => setTimeout(() => fit(true), 350));
  };
  view.addEventListener("load", ready);
  if (view.contentDocument?.readyState === "complete" && view.contentDocument.body?.childElementCount) ready();
  let timer = 0;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => fit(false), 200);
  });
  document.querySelector(".site-widths")?.addEventListener("click", (e) => {
    const button = e.target instanceof Element ? e.target.closest("[data-width]") : null;
    if (!button || !wrap) return;
    for (const b of button.parentElement?.children ?? []) b.setAttribute("aria-pressed", String(b === button));
    const w = button.getAttribute("data-width");
    wrap.style.maxInlineSize = w === "full" ? "" : `calc(${w}px + 2px)`;
    setTimeout(() => fit(false), 280);
  });
}

// Copy config: the settings popover shows the switches as a perfectline.config.json (built from the package's
// src/config/switches.ts), refreshed whenever a switch is pressed or the popover opens.
const configCode = document.getElementById("site-config-json");
if (configCode) {
  import("./config-switches.js").then(({ configJson }) => {
    const read = (key, attr, fallback) => {
      try {
        const v = localStorage.getItem(key);
        if (v) return v;
      } catch {}
      return document.documentElement.getAttribute(attr) || fallback;
    };
    const show = () => {
      configCode.textContent = configJson({
        theme: read("pl-theme", "data-theme", "system"),
        accent: read("pl-accent", "data-accent", "iris"),
        corners: read("pl-corners", "data-corners", "sharp"),
      })
        .trimEnd()
        // Short arrays on one line, so the panel stays small: "themes": ["dark", "light", "dim"].
        .replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, items) => `[${items.split(/,\s+/).join(", ")}]`);
    };
    show();
    document.addEventListener("click", (e) => {
      if (e.target instanceof Element && e.target.closest("[data-set-theme], [data-set-accent], [data-set-corners]"))
        setTimeout(show);
    });
    document.getElementById("site-settings")?.addEventListener("toggle", show);
  });
}
