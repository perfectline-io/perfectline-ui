---
title: Quantity
description: A stepper for quantities: minus, a number field, plus.
module: qty
---

Put the two buttons and the number field in a `join` and add `qty`. The field takes typing and the arrow keys by itself; the buttons need a few lines of your own script to step the value. Give each button a label that names what it changes.

## Default and small

```html preview
<div class="cluster">
  <div class="join qty">
    <button class="btn btn-square" type="button" aria-label="One fewer">{{icon:minus}}</button>
    <input class="input" type="number" name="quantity" value="1" min="1" max="12" inputmode="numeric" aria-label="Quantity">
    <button class="btn btn-square" type="button" aria-label="One more">{{icon:plus}}</button>
  </div>
  <div class="join qty qty-sm">
    <button class="btn btn-sm btn-square" type="button" aria-label="One fewer">{{icon:minus}}</button>
    <input class="input input-sm" type="number" name="quantity-sm" value="2" min="0" max="12" inputmode="numeric" aria-label="Quantity">
    <button class="btn btn-sm btn-square" type="button" aria-label="One more">{{icon:plus}}</button>
  </div>
</div>
```

## Stepping the value

```js
for (const box of document.querySelectorAll(".qty")) {
  const field = box.querySelector("input");
  const [less, more] = box.querySelectorAll("button");
  less.addEventListener("click", () => field.stepDown());
  more.addEventListener("click", () => field.stepUp());
}
```

## Classes

| Class | What it does |
|---|---|
| `qty` | On a `join`: a narrow centred number field without the browser's spin arrows, buttons that don't shrink |
| `qty-sm` | A narrower field, for small buttons and `input-sm` |
