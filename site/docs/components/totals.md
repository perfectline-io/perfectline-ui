---
title: Totals
description: The money summary of a cart, checkout or order, line by line down to the total.
module: totals
---

A `<dl class="totals">` with a `<div>` per row, each holding a `<dt>` label and a `<dd>` amount. The last row, `totals-total`, is larger and in full ink.

## Order summary

```html preview
<dl class="totals" style="max-width: 24rem">
  <div><dt>Subtotal</dt><dd>$152.00</dd></div>
  <div><dt>Shipping</dt><dd>Free</dd></div>
  <div><dt>Discount <span class="badge badge-mono">WINTER10</span></dt><dd>−$15.20</dd></div>
  <div><dt>Tax</dt><dd>$11.29</dd></div>
  <div class="totals-total"><dt>Total</dt><dd><span class="totals-currency">USD</span>$148.09</dd></div>
</dl>
```

## Classes

| Class | What it does |
|---|---|
| `totals` | Rows of muted labels and tabular amounts, hairlines between |
| `totals-total` | The last row: body size, full ink, a stronger line above |
| `totals-currency` | A small quiet currency code before the amount |
