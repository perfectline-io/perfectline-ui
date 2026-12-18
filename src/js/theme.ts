/**
 * Theme, accent and corners switcher. The choice lives in localStorage and is mirrored as
 * data-theme / data-accent / data-corners on <html>; controls anywhere on the page drive it by
 * delegation, and every change is announced as a "pl:theme" CustomEvent. Importing this module
 * wires the page once; put BOOT_SNIPPET in <head> so the first paint already has the settings.
 */

export type Theme = "light" | "dark" | "dim" | "system";
export type Accent = "iris" | "ember" | "jade" | "mono";
export type Corners = "sharp" | "balanced" | "soft";

export interface Settings {
  theme: Theme;
  accent: Accent;
  corners: Corners;
}

type Kind = keyof Settings;
const KINDS = ["theme", "accent", "corners"] as const;
const VALUES: Record<Kind, readonly string[]> = {
  theme: ["light", "dark", "dim", "system"],
  accent: ["iris", "ember", "jade", "mono"],
  corners: ["sharp", "balanced", "soft"],
};
const DEFAULTS: Settings = { theme: "system", accent: "iris", corners: "sharp" };

/** Inline in <head> before the module loads, so there is no flash of the wrong theme. */
export const BOOT_SNIPPET =
  'try{var d=document.documentElement,s=localStorage,t=s.getItem("pl-theme"),a=s.getItem("pl-accent"),c=s.getItem("pl-corners");if(t&&t!=="system")d.dataset.theme=t;if(a)d.dataset.accent=a;if(c&&c!=="sharp")d.dataset.corners=c}catch(e){}';

export function read(storage: Pick<Storage, "getItem">): Settings {
  const s = { ...DEFAULTS } as Record<Kind, string>;
  try {
    for (const k of KINDS) {
      const raw = storage.getItem(`pl-${k}`);
      if (raw !== null && VALUES[k].includes(raw)) s[k] = raw;
    }
  } catch {
    // Storage threw (private mode or disabled cookies): count it as empty.
  }
  return s as Settings;
}

export function attributes(s: Settings): Record<"data-theme" | "data-accent" | "data-corners", string | null> {
  return {
    "data-theme": s.theme === "system" ? null : s.theme,
    "data-accent": s.accent,
    "data-corners": s.corners === "sharp" ? null : s.corners,
  };
}

function getStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const EMPTY_STORAGE: Pick<Storage, "getItem"> = { getItem: () => null };

let current: Settings = { ...DEFAULTS };
let wiredRoot: Document | HTMLElement | null = null;
let teardown: (() => void) | null = null;

function applyAttributes(s: Settings): void {
  const el = document.documentElement;
  for (const [name, value] of Object.entries(attributes(s))) {
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  }
}

function syncControls(s: Settings, scope: Document | HTMLElement): void {
  for (const k of KINDS) {
    const value = s[k];
    for (const btn of scope.querySelectorAll(`[data-set-${k}]`)) {
      if (btn instanceof HTMLElement)
        btn.setAttribute("aria-pressed", String(btn.getAttribute(`data-set-${k}`) === value));
    }
    const sel = scope.querySelector(`[data-${k}-select]`);
    if (sel instanceof HTMLSelectElement) sel.value = value;
  }
}

function setSetting(k: Kind, value: string | null): void {
  set({ [k]: value } as Partial<Settings>);
}

export function set(partial: Partial<Settings>): void {
  const next: Settings = { ...current, ...partial };
  current = next;
  const st = getStorage();
  if (st) {
    try {
      for (const k of KINDS) st.setItem(`pl-${k}`, next[k]);
    } catch {
      // Ignore storage errors: the page still updates for this session.
    }
  }
  const apply = () => applyAttributes(next);
  const keys = Object.keys(partial);
  const onlyTheme = keys.length === 1 && keys[0] === "theme";
  const doc = document as Document & { startViewTransition?: (callback: () => void) => unknown };
  if (
    onlyTheme &&
    typeof doc.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    doc.startViewTransition(apply);
  } else {
    apply();
  }
  syncControls(next, wiredRoot ?? document);
  document.dispatchEvent(new CustomEvent("pl:theme", { detail: next }));
}

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;
  wiredRoot = root;
  current = read(getStorage() ?? EMPTY_STORAGE);

  const onClick = (e: Event): void => {
    const el = e.target;
    if (!(el instanceof Element)) return;
    for (const k of KINDS) {
      const btn = el.closest(`[data-set-${k}]`);
      if (btn) return void setSetting(k, btn.getAttribute(`data-set-${k}`));
    }
  };

  const onChange = (e: Event): void => {
    const el = e.target;
    if (!(el instanceof HTMLSelectElement)) return;
    for (const k of KINDS) {
      if (el.hasAttribute(`data-${k}-select`)) return void setSetting(k, el.value);
    }
  };

  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  applyAttributes(current);
  syncControls(current, root);

  teardown = () => {
    root.removeEventListener("click", onClick);
    root.removeEventListener("change", onChange);
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
