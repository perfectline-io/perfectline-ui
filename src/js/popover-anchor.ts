/**
 * Fallback placement for dropdowns where anchor positioning is missing.
 *
 * An open `[popover].dropdown` is placed below its `popovertarget` button (above with `dropdown-top`), its start edge on the
 * button's start edge (end edge with `dropdown-end`; rtl swaps start and end), flipped to the other
 * side when there is no room, then clamped to stay 8px inside the viewport. It re-places on scroll
 * and resize while open. Where `CSS.supports("position-area: block-end")` is true this module does
 * nothing. Importing this module wires the page once.
 */

export interface Rect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const GAP = 4;
const MARGIN = 8;

export function place(
  button: Rect,
  panel: { width: number; height: number },
  viewport: { width: number; height: number },
  opts: { end: boolean; top: boolean; rtl: boolean }
): { top: number; left: number } {
  const below = button.bottom + GAP;
  const above = button.top - GAP - panel.height;
  let top = opts.top ? above : below;
  const fitsBelow = below + panel.height <= viewport.height;
  const fitsAbove = above >= 0;
  if (opts.top ? !fitsAbove && fitsBelow : !fitsBelow && fitsAbove) top = opts.top ? below : above;
  // In rtl start and end swap, so the end alignment flips with the direction.
  let left = opts.end !== opts.rtl ? button.right - panel.width : button.left;
  top = Math.max(MARGIN, Math.min(top, viewport.height - panel.height - MARGIN));
  left = Math.max(MARGIN, Math.min(left, viewport.width - panel.width - MARGIN));
  return { top, left };
}

let teardown: (() => void) | null = null;
const open = new Set<HTMLElement>();
let watching = false;

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;
  if (typeof CSS !== "undefined" && CSS.supports("position-area: block-end")) {
    // Native anchor positioning places the panel; there is nothing to fall back to.
    teardown = () => {
      teardown = null;
    };
    return teardown;
  }

  const placePanel = (panel: HTMLElement): void => {
    const button = document.querySelector(`[popovertarget="${panel.id}"]`);
    if (!(button instanceof HTMLElement)) return;
    const b = button.getBoundingClientRect();
    const r = panel.getBoundingClientRect();
    const p = place(
      { top: b.top, left: b.left, right: b.right, bottom: b.bottom, width: b.width, height: b.height },
      { width: r.width, height: r.height },
      { width: window.innerWidth, height: window.innerHeight },
      {
        end: panel.classList.contains("dropdown-end"),
        top: panel.classList.contains("dropdown-top"),
        rtl: getComputedStyle(panel).direction === "rtl",
      }
    );
    // The popover default is centered with margin: auto; top and left take over.
    panel.style.margin = "0";
    panel.style.top = `${p.top}px`;
    panel.style.left = `${p.left}px`;
  };

  const reposition = (): void => {
    for (const panel of open) placePanel(panel);
  };

  const watch = (on: boolean): void => {
    if (on === watching) return;
    watching = on;
    if (on) {
      document.addEventListener("scroll", reposition, { capture: true, passive: true });
      window.addEventListener("resize", reposition);
    } else {
      document.removeEventListener("scroll", reposition, { capture: true });
      window.removeEventListener("resize", reposition);
    }
  };

  // toggle does not bubble, so it is heard in the capture phase.
  const onToggle = (e: Event): void => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    if (!t.hasAttribute("popover") || !t.classList.contains("dropdown")) return;
    if (e instanceof ToggleEvent && e.newState === "open") {
      open.add(t);
      placePanel(t);
      watch(true);
    } else if (open.delete(t)) {
      watch(open.size > 0);
    }
  };

  root.addEventListener("toggle", onToggle, true);
  teardown = () => {
    root.removeEventListener("toggle", onToggle, true);
    watch(false);
    open.clear();
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
