---
title: Product
description: The pieces every shop page repeats: product cards, prices, rating and stock lines, and the buying column of a product page.
module: product
---

A product card is a `product-card` holding a `.ph` picture, a `product-row` with the name and price, and a short `product-note`. Put a `card-link` on the name's link: it covers the whole card, so each card is one tab stop named after the product, and the picture dims on hover. The price is set apart by weight, not colour; on a sale, the old price follows in an `<s>`.

## Cards

```html preview
<ul class="auto-grid" style="--min: 12rem; --grid-gap: 2.5rem 1.5rem">
  <li class="product-card">
    <div class="ph" style="--ratio: 1"></div>
    <div class="product-row">
      <h3 class="product-name"><a class="card-link" href="#">Ridge stoneware mug</a></h3>
      <p class="product-price">$28</p>
    </div>
    <p class="product-note">Chalk, 12 oz</p>
  </li>
  <li class="product-card">
    <div class="ph" style="--ratio: 1"><span class="badge badge-overlay badge-accent">Sale</span></div>
    <div class="product-row">
      <h3 class="product-name"><a class="card-link" href="#">Tide serving bowl</a></h3>
      <p class="product-price"><span class="sr-only">Sale price</span>$48 <s><span class="sr-only">was</span>$64</s></p>
    </div>
    <p class="product-note">Sand, 10 in</p>
  </li>
  <li class="product-card">
    <div class="ph" style="--ratio: 1"></div>
    <div class="product-row">
      <h3 class="product-name"><a class="card-link" href="#">Stonewashed linen throw</a></h3>
      <p class="product-price">$129</p>
    </div>
    <p class="product-rating"><span class="rating rating-sm" style="--value: 4.6" role="img" aria-label="Rated 4.6 out of 5"></span><span class="tabular" aria-hidden="true">4.6 (158)</span><span class="sr-only">158 reviews</span></p>
    <p class="product-swatches"><span class="sr-only">Colours:</span><span class="swatch swatch-sm" role="img" aria-label="Slate" style="--swatch: color-mix(in oklab, var(--color-chart-sky) 40%, var(--color-neutral))"></span><span class="swatch swatch-sm" role="img" aria-label="Oat" style="--swatch: color-mix(in oklab, var(--color-warning) 25%, var(--color-neutral-content))"></span><span class="swatch swatch-sm" role="img" aria-label="Clay" style="--swatch: color-mix(in oklab, var(--color-chart-ember) 70%, var(--color-neutral))"></span></p>
  </li>
</ul>
```

## Stock lines

In stock is green with a check. Made to order and sold out are quiet; only a few left is a warning.

```html preview
<div class="stack" style="--stack-gap: 0.5rem">
  <p class="product-stock">{{icon:check icon-sm}}In stock, ships in 1–2 days</p>
  <p class="product-stock product-stock-wait">{{icon:clock icon-sm}}Made to order, ships in 2 weeks</p>
  <p class="product-stock product-stock-low">Only 3 left in moss</p>
  <p class="product-stock product-stock-out">Sold out, back in January</p>
</div>
```

## Buying column

On a product page or in a quick view: `product-buy` holds the title, the large price and the rating in `product-buy-head`, then a `product-form`. Each option group is a `<fieldset class="product-opt">`; a `product-opt-help` link sits across from its legend. Put the gallery and the column in a `product-page` for the wide-and-narrow split from 64rem.

```html preview
<div class="product-buy" style="max-width: 28rem">
  <div class="product-buy-head">
    <h2 class="product-title">Ridge stoneware mug</h2>
    <p class="product-price-lg"><span class="sr-only">Price</span>$28</p>
    <p class="product-rating"><span class="rating rating-sm" style="--value: 4.8" role="img" aria-label="Rated 4.8 out of 5"></span><span class="tabular" aria-hidden="true">4.8</span><a class="link" href="#">212 reviews</a></p>
  </div>
  <form class="product-form">
    <fieldset class="product-opt">
      <legend class="label">Colour</legend>
      <div class="product-swatches">
        <input class="swatch" type="radio" name="mug-colour" value="chalk" aria-label="Chalk" style="--swatch: var(--color-neutral-content)" checked>
        <input class="swatch" type="radio" name="mug-colour" value="clay" aria-label="Clay" style="--swatch: color-mix(in oklab, var(--color-chart-ember) 70%, var(--color-neutral))">
        <input class="swatch" type="radio" name="mug-colour" value="charcoal" aria-label="Charcoal" style="--swatch: var(--color-neutral)">
      </div>
    </fieldset>
    <fieldset class="product-opt">
      <legend class="label">Size</legend>
      <a class="product-opt-help" href="#">Size guide</a>
      <div class="choices choices-sm">
        <label class="choice choice-tile"><input type="radio" name="mug-size" value="8">8 oz<span>$26</span></label>
        <label class="choice choice-tile"><input type="radio" name="mug-size" value="12" checked>12 oz<span>$28</span></label>
        <label class="choice choice-tile"><input type="radio" name="mug-size" value="16" disabled>16 oz<span>Sold out</span></label>
      </div>
    </fieldset>
    <button class="btn btn-primary btn-block" type="button">Add to cart</button>
    <p class="product-stock">{{icon:check icon-sm}}In stock, ships in 1–2 business days</p>
  </form>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `product-head` | The row above a product list: heading on one side, a "see all" link or view switch on the other |
| `product-card` | Picture, then text in 14px; the picture dims when the card's `card-link` is hovered, the focus ring goes round the card |
| `product-row` | Name and price on one row; the price wraps under a long name |
| `product-name` | The name, medium weight, taking the room the price leaves |
| `product-price` | Medium weight, tabular figures; an `<s>` inside is the old price, quiet |
| `product-note` | A short muted line: colour, size, a descriptor |
| `product-rating` | Stars and a count on one small muted line |
| `product-stock` | A small line with an icon: green for in stock |
| `product-stock-wait`, `product-stock-out` | Made to order, sold out: muted |
| `product-stock-low` | Only a few left: warning colour |
| `product-swatches` | A wrapping row of swatches; wider gaps inside an option group |
| `product-page` | Gallery and buying column, 7 to 5 from 64rem, stacked below |
| `product-buy` | The buying column: a stack with 1.5rem gaps |
| `product-buy-head` | Title, price and rating, close together |
| `product-title` | The product name as the page title: 24px, 30px from 64rem |
| `product-price-lg` | The price on a product page: large, regular weight, so it reads as a figure |
| `product-form` | The options and the button, 1.5rem apart |
| `product-opt` | A `<fieldset>` option group whose legend floats, so a help link fits across from it |
| `product-opt-help` | The small underlined link across from an option group's legend |
