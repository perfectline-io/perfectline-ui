/**
 * Pointer spotlight: sets --x and --y (px from the element's border box) on .spotlight elements as the
 * mouse moves, for src/motion/spotlight.css. One passive pointermove listener on the root, throttled to
 * one update per animation frame; inside a .spotlight-group every .spotlight of that group is updated,
 * so the light spills into neighbouring cards. Importing this module wires the page once.
 */

export function localPoint(
  rect: { left: number; top: number },
  clientX: number,
  clientY: number
): { x: string; y: string } {
  return {
    x: `${Math.round(clientX - rect.left)}px`,
    y: `${Math.round(clientY - rect.top)}px`,
  };
}

type Pending = { target: EventTarget | null; x: number; y: number };

let teardown: (() => void) | null = null;
let pending: Pending | null = null;
let rafId = 0;

function update(p: Pending): void {
  const t = p.target;
  if (!(t instanceof Element)) return;
  const spot = t.closest<HTMLElement>(".spotlight");
  if (!spot) return;
  const group = t.closest(".spotlight-group");
  const targets = group ? [...group.querySelectorAll<HTMLElement>(".spotlight")] : [spot];
  for (const el of targets) {
    const pt = localPoint(el.getBoundingClientRect(), p.x, p.y);
    el.style.setProperty("--x", pt.x);
    el.style.setProperty("--y", pt.y);
  }
}

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;

  const onMove = (e: Event): void => {
    if (!(e instanceof PointerEvent)) return;
    if (e.pointerType !== "mouse") return;
    pending = { target: e.target, x: e.clientX, y: e.clientY };
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      const p = pending;
      pending = null;
      if (p) update(p);
    });
  };

  root.addEventListener("pointermove", onMove, { passive: true });
  teardown = () => {
    root.removeEventListener("pointermove", onMove);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    pending = null;
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
