---
title: Prose
description: Long-form text from Markdown or a CMS, with headings, lists, code, quotes and tables spaced for reading.
module: base/prose
---

Wrap rendered Markdown in `.prose` (or `.prose prose-sm` for dense docs) inside a `.contain-prose`; components placed inside keep their own look.

## Article

```html preview
<article class="prose">
  <h2>Deploying a preview</h2>
  <p>Every pull request gets its own preview. The build runs once, the result is stored, and the link appears on the request within a minute. Read <a href="/how-previews-are-built">how previews are built</a> if one is slow.</p>
  <ul>
    <li>Previews use the same environment variables as staging.</li>
    <li>They are removed a week after the request closes.</li>
    <li>Set <code>PREVIEW=off</code> in the request to skip one.</li>
  </ul>
  <h3>Choosing a region</h3>
  <p>Previews run in the region closest to the person who opened the request.</p>
  <blockquote><p>Keep previews cheap: they should start in seconds and cost nothing while idle.</p></blockquote>
  <pre><code>bun run build --preview</code></pre>
  <table>
    <thead><tr><th>Setting</th><th>Default</th><th>What it does</th></tr></thead>
    <tbody>
      <tr><td><code>region</code></td><td>auto</td><td>Where the preview runs</td></tr>
      <tr><td><code>ttl</code></td><td>7d</td><td>How long it is kept after the request closes</td></tr>
    </tbody>
  </table>
  <hr>
  <p>Questions go in the team channel.</p>
</article>
```

## Task lists, fold-outs and sound

A list item that starts with a checkbox drops its bullet, the way Markdown renderers write task lists; give the box `class="checkbox"` and `disabled`, and a name. A plain `<details>` folds between hairlines. A `.code-block` keeps its own frame. Audio and video take the full width.

```html preview
<article class="prose">
  <ul>
    <li><input class="checkbox" type="checkbox" checked disabled aria-label="Done"> Move the previews to the new region</li>
    <li><input class="checkbox" type="checkbox" disabled aria-label="To do"> Turn the old region off</li>
  </ul>
  <details open><summary>How the region was chosen</summary><p>Three regions ran the same build for a week. The new one was fastest on every day.</p></details>
  <details><summary>What it costs</summary><p>The same as before.</p></details>
  <figure class="code-block" data-theme="dark"><figcaption class="code-header"><span class="code-title">Terminal</span></figcaption><pre tabindex="0"><code>bun run build --preview</code></pre></figure>
  <audio controls aria-label="The recorded walkthrough"></audio>
</article>
```

## Small

```html preview
<div class="prose prose-sm">
  <h2>Install</h2>
  <p>Add the package, then import the stylesheet once at the root of your app.</p>
  <ol>
    <li>Install <code>@perfectline-io/ui</code>.</li>
    <li>Import <code>perfectline-ui.css</code>.</li>
    <li>Set <code>data-theme</code> on the root element.</li>
  </ol>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `prose` | 16px body, 24px between blocks, 64px above `h2`, 40px above `h3`, headings close to their text |
| `prose-sm` | 14px body with tighter gaps, for dense docs |

## Tables in prose

On phones a bare `<table>` in `.prose` scrolls sideways inside itself, so a wide one never widens the page. A scrolling element needs keyboard focus to be usable without a pointer, so where your Markdown renderer lets you, wrap each table in `<div class="table-wrap" tabindex="0" role="region" aria-label="…">` (and give the table `class="table"` for the framed look): the wrapper takes focus and scrolls, and the table inside it stops scrolling on its own. This site does that for every Markdown table.
