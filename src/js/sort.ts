/** Sortable tables: a click on a header's .th-sort button sorts the rows. */

// First up, then down, and aria-sort on the header cells stays right. Numbers sort as numbers, also with units and
// thousands separators; a cell's data-value goes before its text. Empty cells stay last. Importing this module wires
// the page once.

// Not the start of a date, a time or a version (2026-12-09, 03:50, 1.2.3): those sort as text.
const NUMBER = /^[^\d-]{0,2}(-?\d[\d,]*(?:\.\d+)?)(?![\d,.]*[-/:.]\d)/;

/** The number a cell starts with ("$1,240.00", "12 ms", "0.02%"), or null when it holds words. */
export function cellNumber(text: string): number | null {
  const found = NUMBER.exec(text.trim().replace(/[−–]/, "-"))?.[1];
  return found === undefined ? null : Number(found.replaceAll(",", ""));
}

/** The order of the rows, as indexes into `values`. Equal values keep their order, in both directions. */
export function sortOrder(values: string[], down: boolean): number[] {
  const numeric = values.every((v) => v.trim() === "" || cellNumber(v) !== null);
  const compare = (a: string, b: string): number =>
    numeric ? (cellNumber(a) ?? 0) - (cellNumber(b) ?? 0) : a.localeCompare(b, undefined, { numeric: true });
  return values
    .map((value, index) => ({ value: value.trim(), index }))
    .sort((a, b) => {
      if (a.value === "" || b.value === "") return Number(a.value === "") - Number(b.value === "");
      return down ? compare(b.value, a.value) : compare(a.value, b.value);
    })
    .map((entry) => entry.index);
}

function cellText(row: HTMLTableRowElement, column: number): string {
  const cell = row.cells[column];
  return cell?.dataset.value ?? cell?.textContent ?? "";
}

function sortBy(header: HTMLTableCellElement): void {
  const table = header.closest("table");
  const body = table?.tBodies[0];
  if (!table || !body) return;
  const down = header.getAttribute("aria-sort") === "ascending";
  const rows = [...body.rows];
  const values = rows.map((row) => cellText(row, header.cellIndex));
  body.append(...sortOrder(values, down).flatMap((i) => rows[i] ?? []));
  for (const other of table.querySelectorAll("th[aria-sort]")) other.removeAttribute("aria-sort");
  header.setAttribute("aria-sort", down ? "descending" : "ascending");
}

let teardown: (() => void) | null = null;

export function init(root: Document | HTMLElement = document): () => void {
  if (teardown) return teardown;
  const onClick = (e: Event): void => {
    if (!(e.target instanceof Element)) return;
    const header = e.target.closest(".th-sort")?.closest("th");
    if (header) sortBy(header);
  };
  root.addEventListener("click", onClick);
  teardown = () => {
    root.removeEventListener("click", onClick);
    teardown = null;
  };
  return teardown;
}

if (typeof document !== "undefined") init();
