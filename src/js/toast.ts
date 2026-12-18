/**
 * Toasts: short notices that appear in a corner and leave by themselves. toast() builds one .toast
 * (icon, title, optional text, optional action, close button), appends it to the first .toaster —
 * or to a new one at the end of <body> — and returns a function that dismisses it. The timer
 * pauses while the pointer is over the toast or focus is inside it, and resumes with the time
 * that was left. At most three are shown at once: adding a fourth dismisses the oldest.
 * Importing this module touches no DOM; toast() is the whole API.
 */

export interface ToastOptions {
  title: string;
  text?: string;
  tone?: "success" | "warning" | "error" | "info";
  action?: { label: string; onClick: () => void };
  duration?: number;
}

/** The time left of a countdown when it was paused after (pausedAt - startedAt) ms. */
export function remaining(total: number, startedAt: number, pausedAt: number): number {
  return Math.max(0, total - pausedAt + startedAt);
}

/** The icon name for a tone: success, warning, error, and info for "info", none or unknown. */
export function iconFor(tone?: string): string {
  if (tone === "success") return "circle-check";
  if (tone === "warning") return "triangle-alert";
  if (tone === "error") return "circle-x";
  return "info";
}

/** The Lucide path data (ISC), as scripts/icons.ts collapses it: children separated by one space. */
const PATHS: Record<string, string> = {
  "circle-check": `<circle cx="12" cy="12" r="10" /> <path d="m16 9-5.5 5.5L8 12" />`,
  "triangle-alert": `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /> <path d="M12 9v4" /> <path d="M12 17h.01" />`,
  "circle-x": `<circle cx="12" cy="12" r="10" /> <path d="m15 9-6 6" /> <path d="m9 9 6 6" />`,
  info: `<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />`,
  x: `<path d="M18 6 6 18" /> <path d="m6 6 12 12" />`,
};

/** The same wrapper scripts/icons.ts produces. */
function iconSvg(name: string): string {
  return `<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;
}

const mk = (tag: string): HTMLElement => document.createElement(tag);

export function toast(opts: ToastOptions): () => void {
  const el = mk("div");
  el.className = opts.tone ? `toast toast-${opts.tone}` : "toast";
  // Only the fixed icon strings go through innerHTML; every option text uses textContent.
  el.innerHTML = iconSvg(iconFor(opts.tone));

  const body = mk("div");
  body.className = "toast-body";
  const line = (cls: string, text: string): void => {
    const p = mk("p");
    p.className = cls;
    p.textContent = text;
    body.append(p);
  };
  line("toast-title", opts.title);
  if (opts.text) line("toast-text", opts.text);
  el.append(body);

  let timerId: ReturnType<typeof setTimeout> | 0 = 0;
  let left = opts.duration ?? (opts.action ? 8000 : 5000);
  let segStart = 0;
  let hovered = false;
  let focused = false;
  let dismissed = false;

  const dismiss = (): void => {
    if (dismissed) return;
    dismissed = true;
    if (timerId) clearTimeout(timerId);
    el.dataset.leaving = "";
    const rm = (): void => el.remove();
    el.ontransitionend = rm;
    setTimeout(rm, 300);
  };

  const act = opts.action;
  if (act) {
    const action = mk("button");
    action.className = "btn btn-sm";
    action.textContent = act.label;
    action.onclick = () => {
      act.onClick();
      dismiss();
    };
    el.append(action);
  }

  const close = mk("button");
  close.className = "btn btn-ghost btn-square btn-xs toast-close";
  close.setAttribute("aria-label", "Dismiss");
  close.innerHTML = iconSvg("x");
  close.onclick = dismiss;
  el.append(close);

  // One handler for both pauses: arm the timer again when neither holds, freeze what is left
  // when one starts. It also arms the first countdown, while nothing holds yet.
  const upd = (): void => {
    if (timerId === 0) {
      if (!dismissed && left > 0 && !hovered && !focused) {
        segStart = Date.now();
        timerId = setTimeout(dismiss, left);
      }
    } else if (hovered || focused) {
      clearTimeout(timerId);
      timerId = 0;
      left = remaining(left, segStart, Date.now());
    }
  };
  el.onpointerenter = () => {
    hovered = true;
    upd();
  };
  el.onpointerleave = () => {
    hovered = false;
    upd();
  };
  el.addEventListener("focusin", () => {
    focused = true;
    upd();
  });
  el.addEventListener("focusout", () => {
    focused = false;
    upd();
  });

  let toaster = document.querySelector(".toaster");
  if (!(toaster instanceof HTMLElement)) {
    toaster = mk("section");
    toaster.className = "toaster";
    toaster.setAttribute("aria-live", "polite");
    toaster.setAttribute("aria-label", "Notifications");
    document.body.append(toaster);
  }
  toaster.append(el);
  // The toaster stacks newest last, so the first toast that is not leaving is the oldest.
  const shown = toaster.querySelectorAll(".toast:not([data-leaving])");
  if (shown.length > 3) shown[0]?.querySelector<HTMLElement>(".toast-close")?.click();

  upd();
  return dismiss;
}
