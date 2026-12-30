/**
 * Copy buttons for code blocks, on [data-copy].
 *
 * A delegated click copies the text of the selector in the attribute value, or of the first visible <pre> of the .code-block, announces the result in a visually
 * hidden live region, and marks the button with data-copied for a moment. Importing this module wires
 * the page once.
 */

export function textToCopy(text: string): string {
  return text.endsWith("\n") ? text.slice(0, -1) : text;
}

let teardown: (() => void) | null = null;
let live: HTMLSpanElement | null = null;
const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

function announce(message: string): void {
  if (!live) {
    live = document.createElement("span");
    live.className = "sr-only";
    live.setAttribute("aria-live", "polite");
    document.body.append(live);
  }
  live.textContent = "";
  live.textContent = message;
}

function markCopied(button: HTMLElement): void {
  button.setAttribute("data-copied", "");
  const old = timers.get(button);
  if (old !== undefined) clearTimeout(old);
  timers.set(
    button,
    setTimeout(() => {
      button.removeAttribute("data-copied");
      timers.delete(button);
    }, 1500)
  );
}

function sourceText(button: HTMLElement): string | null {
  const sel = button.getAttribute("data-copy");
  if (sel) return document.querySelector(sel)?.textContent ?? null;
  return button.closest(".code-block")?.querySelector("pre:not([hidden])")?.textContent ?? null;
}

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;

  const onClick = (e: Event): void => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const button = t.closest<HTMLElement>("[data-copy]");
    if (!button) return;
    const text = sourceText(button);
    if (text === null || text === "") return;
    const toCopy = textToCopy(text);
    const pending = navigator.clipboard?.writeText(toCopy);
    if (!pending) {
      // No clipboard API (insecure context): announce it like any other failure.
      announce("Copy failed");
      return;
    }
    pending.then(
      () => {
        markCopied(button);
        announce("Copied");
      },
      () => {
        announce("Copy failed");
      }
    );
  };

  root.addEventListener("click", onClick);
  teardown = () => {
    root.removeEventListener("click", onClick);
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
