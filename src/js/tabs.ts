/**
 * Keyboard and click handling for ARIA tabs: a [role="tablist"] of [role="tab"] elements, each naming
 * its panel with aria-controls. Click and Enter or Space select; the arrow keys, Home and End only move
 * focus (manual activation), skipping disabled tabs. Selection updates aria-selected and tabindex on
 * the tabs, hidden on the panels, and announces a "pl:tab" CustomEvent on the tablist. Importing this
 * module wires the page once.
 */

export function nextIndex(current: number, count: number, key: string, vertical: boolean, rtl: boolean): number | null {
  if (count < 1) return null;
  const cur = ((current % count) + count) % count;
  const next = (cur + 1) % count;
  const prev = (cur - 1 + count) % count;
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowDown":
      return vertical ? next : null;
    case "ArrowUp":
      return vertical ? prev : null;
    case "ArrowRight":
      if (vertical) return null;
      return rtl ? prev : next;
    case "ArrowLeft":
      if (vertical) return null;
      return rtl ? next : prev;
    default:
      return null;
  }
}

export function isSelectKey(key: string): boolean {
  return key === "Enter" || key === " ";
}

function isDisabled(tab: Element): boolean {
  return tab.getAttribute("aria-disabled") === "true" || tab.hasAttribute("disabled");
}

function select(tab: Element): void {
  const tablist = tab.closest('[role="tablist"]');
  if (!tablist) return;
  const doc = tablist.ownerDocument;
  let panel: Element | null = null;
  for (const t of tablist.querySelectorAll('[role="tab"]')) {
    const chosen = t === tab;
    t.setAttribute("aria-selected", String(chosen));
    if (chosen) t.removeAttribute("tabindex");
    else t.setAttribute("tabindex", "-1");
    const id = t.getAttribute("aria-controls");
    const el = id === null ? null : doc.getElementById(id);
    if (el) {
      if (chosen) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    }
    if (chosen) panel = el;
  }
  tablist.dispatchEvent(new CustomEvent("pl:tab", { bubbles: true, detail: { tab, panel } }));
}

function focusNext(tabs: HTMLElement[], from: number, key: string, vertical: boolean, rtl: boolean): void {
  let idx = nextIndex(from, tabs.length, key, vertical, rtl);
  // nextIndex knows nothing about disabled tabs: retry in the same direction until one is found,
  // or until every tab has been seen (all disabled), so the loop always ends.
  for (let i = 0; idx !== null && i < tabs.length; i++) {
    const t = tabs[idx];
    if (t === undefined) return;
    if (!isDisabled(t)) {
      t.focus();
      return;
    }
    idx = nextIndex(idx, tabs.length, key, vertical, rtl);
  }
}

let teardown: (() => void) | null = null;

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;

  const onClick = (e: Event): void => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const tab = t.closest<HTMLElement>('[role="tab"]');
    if (!tab) return;
    if (!tab.closest('[role="tablist"]') || isDisabled(tab)) return;
    select(tab);
  };

  const onKey = (e: Event): void => {
    if (!(e instanceof KeyboardEvent)) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    const tab = t.closest<HTMLElement>('[role="tab"]');
    if (!tab) return;
    const tablist = tab.closest('[role="tablist"]');
    if (!tablist || isDisabled(tab)) return;
    if (isSelectKey(e.key)) {
      e.preventDefault();
      select(tab);
      return;
    }
    const vertical = tablist.getAttribute("aria-orientation") === "vertical";
    const rtl = getComputedStyle(tablist).direction === "rtl";
    const tabs = [...tablist.querySelectorAll<HTMLElement>('[role="tab"]')];
    const current = tabs.indexOf(tab);
    if (current < 0) return;
    focusNext(tabs, current, e.key, vertical, rtl);
  };

  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);
  teardown = () => {
    root.removeEventListener("click", onClick);
    root.removeEventListener("keydown", onKey);
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
