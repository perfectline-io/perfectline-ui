---
title: Table
description: Data tables with hairlines, tabular numbers and a frame that scrolls sideways.
module: table
---

Use a table when people compare rows across the same columns. Put it in `.table-wrap` so a wide table scrolls inside its frame instead of widening the page, and right-align number columns with `.num`.

A wrapper that can scroll also needs `tabindex="0" role="region" aria-label="…"`: then people on a keyboard can focus it and scroll it with the arrow keys, and screen readers announce it by name. Every example below has them.

## Default

```html preview
<div class="table-wrap" tabindex="0" role="region" aria-label="Invoices">
  <table class="table">
    <thead>
      <tr><th>Invoice</th><th>Customer</th><th>Status</th><th>Date</th><th class="num">Amount</th></tr>
    </thead>
    <tbody>
      <tr><td class="mono">INV-2041</td><td>Harbor Coffee</td><td><span class="badge badge-success">Paid</span></td><td>Dec 12</td><td class="num">$1,240.00</td></tr>
      <tr><td class="mono">INV-2040</td><td>Studio Mira</td><td><span class="badge badge-warning">Due</span></td><td>Dec 9</td><td class="num">$860.50</td></tr>
      <tr><td class="mono">INV-2039</td><td>Greenline Bikes</td><td><span class="badge">Draft</span></td><td>Dec 3</td><td class="num">$2,015.75</td></tr>
    </tbody>
  </table>
</div>
```

## Compact, zebra and hover

```html preview
<div class="table-wrap" tabindex="0" role="region" aria-label="Endpoints">
  <table class="table table-compact table-zebra table-hover">
    <thead>
      <tr><th>Endpoint</th><th>Region</th><th class="num">Requests</th><th class="num">p95</th><th class="num">Errors</th></tr>
    </thead>
    <tbody>
      <tr><td class="mono">/api/orders</td><td>us-east</td><td class="num">184,220</td><td class="num">112 ms</td><td class="num">0.02%</td></tr>
      <tr><td class="mono">/api/search</td><td>eu-west</td><td class="num">96,410</td><td class="num">240 ms</td><td class="num">0.10%</td></tr>
      <tr aria-selected="true"><td class="mono">/api/auth</td><td>us-east</td><td class="num">71,005</td><td class="num">64 ms</td><td class="num">0.00%</td></tr>
      <tr><td class="mono">/api/upload</td><td>ap-south</td><td class="num">12,388</td><td class="num">890 ms</td><td class="num">1.30%</td></tr>
    </tbody>
  </table>
</div>
```

## Pinned header

Give the wrapper a height and `.table-pin-head` keeps the header row in view while the body scrolls.

```html preview
<div class="table-wrap" style="max-height: 12rem" tabindex="0" role="region" aria-label="Members">
  <table class="table table-compact table-pin-head">
    <thead><tr><th>Member</th><th>Role</th><th class="num">Seats</th></tr></thead>
    <tbody>
      <tr><td>Ana Ruiz</td><td>Owner</td><td class="num">1</td></tr>
      <tr><td>Kofi Mensah</td><td>Admin</td><td class="num">1</td></tr>
      <tr><td>Lena Park</td><td>Editor</td><td class="num">1</td></tr>
      <tr><td>Sam Ortiz</td><td>Editor</td><td class="num">1</td></tr>
      <tr><td>Priya Nair</td><td>Viewer</td><td class="num">1</td></tr>
      <tr><td>Jonas Weber</td><td>Viewer</td><td class="num">1</td></tr>
      <tr><td>Mei Tanaka</td><td>Viewer</td><td class="num">1</td></tr>
    </tbody>
  </table>
</div>
```

## Cells with sentences

Cells stay on one line, which suits figures. `.table-text` lets the text in them wrap and starts every cell at the top, for comparisons and reports.

```html preview
<div class="table-wrap" tabindex="0" role="region" aria-label="Regions compared">
  <table class="table table-text">
    <thead><tr><th>Region</th><th>Good for</th><th class="num">p95</th></tr></thead>
    <tbody>
      <tr><td>us-east</td><td>The default. Closest to most visitors, and the only region that runs the nightly exports, so reports are ready there first.</td><td class="num">64 ms</td></tr>
      <tr><td>eu-west</td><td>Customers who need their data to stay in the EU. Exports arrive about an hour later than in us-east.</td><td class="num">82 ms</td></tr>
    </tbody>
  </table>
</div>
```

## Sortable columns

Put the header's text in a `<button class="th-sort" type="button">` and load `js/sort.js`. A click sorts the rows, another turns the order round, and the script keeps `aria-sort` on the header right. Numbers sort by size, units and thousands separators included. Where a cell's text doesn't sort well (a date, a status), give the cell a `data-value`. Set `aria-sort` yourself on the column the rows are already sorted by.

```html preview
<div class="table-wrap" tabindex="0" role="region" aria-label="Build times">
  <table class="table table-compact">
    <thead>
      <tr><th aria-sort="ascending"><button class="th-sort" type="button">Project</button></th><th><button class="th-sort" type="button">Last build</button></th><th class="num"><button class="th-sort" type="button">Time</button></th></tr>
    </thead>
    <tbody>
      <tr><td>api</td><td data-value="2026-12-09">Dec 9</td><td class="num">112 s</td></tr>
      <tr><td>docs</td><td data-value="2026-12-12">Dec 12</td><td class="num">9 s</td></tr>
      <tr><td>web</td><td data-value="2026-11-30">Nov 30</td><td class="num">64 s</td></tr>
    </tbody>
  </table>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `table-wrap` | The frame: border, corners, a surface fill, and sideways scrolling inside itself; add `tabindex="0" role="region" aria-label` so the keyboard can reach it |
| `table` | Full width, hairlines between rows, muted header; cells don't wrap |
| `num` | On a `th` or `td`: right-aligned tabular numbers |
| `table-compact` | Tighter rows and UI-size text |
| `table-zebra` | A faint fill on every second row |
| `table-hover` | Rows tint under the pointer |
| `table-text` | Body cells wrap and start at the top, for sentences |
| `th-sort` | The button in a sortable column's header; needs `js/sort.js` |
| `table-pin-head` | The header row sticks to the top of a wrapper with a height |
| `aria-selected="true"` | On a `tr`: the selected fill |
