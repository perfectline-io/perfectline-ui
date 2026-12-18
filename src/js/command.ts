/**
 * Command palette: filters a `dialog.command`'s listbox as you type, moves the
 * active option with ArrowDown/ArrowUp, activates it with Enter, and opens the
 * first palette with Cmd/Ctrl+K. Everything is delegated on the root, and
 * importing this module installs it. The pure parts are `matches` and `step`.
 */

/** True when every word of the query (lower-cased, split on spaces) appears in the text (lower-cased). */
export function matches(query: string, text: string): boolean {
  const words = query
    .toLowerCase()
    .split(" ")
    .filter((word) => word !== "");
  const haystack = text.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/** The next index among `count` visible options for ArrowDown/ArrowUp, wrapping; null when there is nothing to move to. */
export function step(current: number, count: number, key: string): number | null {
  if (count < 1 || (key !== "ArrowDown" && key !== "ArrowUp")) return null;
  const down = key === "ArrowDown";
  if (current < 0) return down ? 0 : count - 1;
  return (current + (down ? 1 : -1) + count) % count;
}

function combobox(target: EventTarget | null): HTMLInputElement | null {
  if (!(target instanceof HTMLElement) || target.getAttribute("role") !== "combobox") return null;
  return target.closest("dialog.command") ? (target as HTMLInputElement) : null;
}

function listFor(input: HTMLInputElement): Element | null {
  const id = input.getAttribute("aria-controls");
  return id ? input.ownerDocument.getElementById(id) : null;
}

function visibleOptions(list: Element): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>('[role="option"]')].filter((option) => !option.hidden);
}

function select(input: HTMLInputElement, list: Element, active: HTMLElement | null): void {
  for (const option of list.querySelectorAll<HTMLElement>('[role="option"]')) {
    option.setAttribute("aria-selected", option === active ? "true" : "false");
  }
  if (active?.id) input.setAttribute("aria-activedescendant", active.id);
  else input.removeAttribute("aria-activedescendant");
  active?.scrollIntoView({ block: "nearest" });
}

function filter(input: HTMLInputElement): void {
  const list = listFor(input);
  if (!list) return;
  let first: HTMLElement | null = null;
  for (const option of list.querySelectorAll<HTMLElement>('[role="option"]')) {
    const hit = matches(input.value, option.textContent ?? "");
    option.hidden = !hit;
    if (hit && first === null) first = option;
  }
  const empty = input.closest("dialog.command")?.querySelector<HTMLElement>(".command-empty");
  if (empty) empty.hidden = first === null;
  select(input, list, first);
}

function handleKeydown(event: Event, doc: Document): void {
  if (!(event instanceof KeyboardEvent)) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    if (doc.querySelector("dialog[open]")) return;
    const palette = doc.querySelector<HTMLDialogElement>("dialog.command");
    if (!palette) return;
    event.preventDefault();
    palette.showModal();
    const input = palette.querySelector<HTMLInputElement>('[role="combobox"]');
    if (input) {
      input.value = "";
      filter(input);
    }
    return;
  }
  const input = combobox(event.target);
  if (!input) return;
  const list = listFor(input);
  if (!list) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const visible = visibleOptions(list);
    const current = visible.findIndex((option) => option.getAttribute("aria-selected") === "true");
    const next = step(current, visible.length, event.key);
    if (next !== null) select(input, list, visible[next] ?? null);
  } else if (event.key === "Enter") {
    event.preventDefault();
    visibleOptions(list)
      .find((option) => option.getAttribute("aria-selected") === "true")
      ?.click();
  }
}

export function init(root: Document | HTMLElement = document): () => void {
  const doc = root instanceof Document ? root : root.ownerDocument;
  const onInput = (event: Event): void => {
    const input = combobox(event.target);
    if (input) filter(input);
  };
  const onKeydown = (event: Event): void => handleKeydown(event, doc);
  root.addEventListener("input", onInput);
  root.addEventListener("keydown", onKeydown);
  return () => {
    root.removeEventListener("input", onInput);
    root.removeEventListener("keydown", onKeydown);
  };
}

if (typeof document !== "undefined") init();
