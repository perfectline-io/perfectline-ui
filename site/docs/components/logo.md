---
title: Logo
description: Wordmarks for logo rows and walls, and the product's own mark.
module: logo
---

A wordmark is an icon and a name on one line. In logo rows they stand for customers and are muted, so they read as a group rather than as links. Give neighbours different voices (`logo-light`, `logo-bold`, `logo-mono`) and the row reads as several brands. Use invented names and Lucide icons: never a real company's logo.

## A row of customers

```html preview
<ul class="cluster" style="--cluster-gap: 2rem">
  <li><span class="logo">{{icon:wind}}Northwind</span></li>
  <li><span class="logo logo-light">{{icon:feather}}fieldnote</span></li>
  <li><span class="logo logo-mono">{{icon:hexagon}}Copperline</span></li>
  <li><span class="logo logo-bold">{{icon:mountain}}QUARRY</span></li>
</ul>
```

## The product's own mark

```html preview
<a class="logo logo-ink logo-md" href="/">{{icon:flower-2}}Larkspur</a>
```

## Classes

| Class | What it does |
|---|---|
| `logo` | Icon and name on one line, semibold, muted ink; 18px by default |
| `logo-md`, `logo-sm` | 16px and 14px |
| `logo-ink` | Full ink, for the product's own mark in a header or footer |
| `logo-light`, `logo-bold`, `logo-mono` | Other voices: normal weight; bold and spaced; mono uppercase |
