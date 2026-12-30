/** List filter: an <input data-filter="#list"> narrows the [data-filter-item]s in #list. */

// It hides the items that don't hold every typed word. A [data-filter-group] with no item left hides too, and
// [data-filter-empty] shows when nothing matches. An input with aria-keyshortcuts="/" takes focus on that key.
// Importing this module wires the page once.

/** Whether the text holds every word of the query, in any order and any case. */
export function matches(text: string, query: string): boolean {
  const hay = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => hay.includes(word));
}

function filter(input: HTMLInputElement): void {
  const list = input.dataset.filter ? document.querySelector(input.dataset.filter) : null;
  if (!list) return;
  let shown = 0;
  for (const item of list.querySelectorAll<HTMLElement>("[data-filter-item]")) {
    // The attribute's value holds words to find the item by that don't show in it.
    item.hidden = !matches(`${item.textContent} ${item.dataset.filterItem}`, input.value);
    if (!item.hidden) shown++;
  }
  for (const group of list.querySelectorAll<HTMLElement>("[data-filter-group]")) {
    group.hidden = !group.querySelector("[data-filter-item]:not([hidden])");
  }
  for (const empty of list.querySelectorAll<HTMLElement>("[data-filter-empty]")) empty.hidden = shown > 0;
}

function onInput(e: Event): void {
  if (e.target instanceof HTMLInputElement && e.target.matches("[data-filter]")) filter(e.target);
}

function onKey(e: Event): void {
  if (!(e instanceof KeyboardEvent) || e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement?.closest("input, textarea, select, [contenteditable]")) return;
  const input = document.querySelector<HTMLInputElement>('input[data-filter][aria-keyshortcuts="/"]');
  if (!input) return;
  e.preventDefault();
  input.focus();
}

let teardown: (() => void) | null = null;

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;
  root.addEventListener("input", onInput);
  root.addEventListener("keydown", onKey);
  // The browser may bring back what was typed before a reload.
  for (const input of root.querySelectorAll<HTMLInputElement>("input[data-filter]")) if (input.value) filter(input);
  teardown = () => {
    root.removeEventListener("input", onInput);
    root.removeEventListener("keydown", onKey);
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
