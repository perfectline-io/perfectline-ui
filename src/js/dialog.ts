/**
 * Fallback for <dialog> in browsers without invoker commands (commandfor) or closedby: buttons with
 * commandfor and command open and close the dialog, and a click on the backdrop of an open
 * dialog[closedby="any"] closes it. Where the browser has both features this module does nothing.
 * Importing this module wires the page once.
 */

export function outside(
  rect: { left: number; top: number; right: number; bottom: number },
  x: number,
  y: number
): boolean {
  return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom;
}

function closeDialog(dlg: HTMLDialogElement): void {
  if (typeof dlg.requestClose === "function") dlg.requestClose();
  else dlg.close();
}

function runCommand(dlg: HTMLDialogElement, command: string | null): void {
  if (command === "show-modal") {
    if (!dlg.open) dlg.showModal();
  } else if (command === "close") {
    dlg.close();
  } else if (command === "request-close") {
    closeDialog(dlg);
  }
}

let teardown: (() => void) | null = null;

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;

  const invoker = !("commandForElement" in HTMLButtonElement.prototype);
  const lightDismiss = !("closedBy" in HTMLDialogElement.prototype);
  const active = invoker || lightDismiss;

  const onClick = (e: Event): void => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (invoker) {
      const btn = t.closest("button[commandfor]");
      if (btn) {
        const id = btn.getAttribute("commandfor");
        const el = id === null ? null : document.getElementById(id);
        if (el instanceof HTMLDialogElement) runCommand(el, btn.getAttribute("command"));
        return;
      }
    }
    // A click on the backdrop lands on the dialog element itself; the point tells panel from backdrop.
    if (
      lightDismiss &&
      e instanceof MouseEvent &&
      t instanceof HTMLDialogElement &&
      t.open &&
      t.getAttribute("closedby") === "any"
    ) {
      const r = t.getBoundingClientRect();
      if (outside(r, e.clientX, e.clientY)) closeDialog(t);
    }
  };

  if (active) root.addEventListener("click", onClick);
  teardown = () => {
    if (active) root.removeEventListener("click", onClick);
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
