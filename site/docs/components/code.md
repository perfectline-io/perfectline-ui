---
title: Code
description: Inline code and code blocks with a file name or tabs, a copy button, highlighted lines and diff marks.
module: code
---

Use `.code` for a name or command inside a sentence and `.code-block` for anything longer than a line; blocks are always dark, so put `data-theme="dark"` on them.

## Inline

```html preview
<p>Run <code class="code">bun run build</code> before you deploy, then open <code class="code">dist/index.html</code>.</p>
```

## Block with a file name

The copy button holds two icons, copy and check; `copy.ts` copies the text of the visible `<pre>` and sets `data-copied` on the button for a moment. On a mouse it shows when the block is hovered or focused.

```html preview
<figure class="code-block" data-theme="dark">
  <figcaption class="code-header">
    <span class="code-title">{{icon:file-code}}src/server.ts</span>
    <button class="code-copy" type="button" data-copy aria-label="Copy code">{{icon:copy}}{{icon:check}}</button>
  </figcaption>
  <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: a code block that scrolls sideways must take keyboard focus -->
  <pre tabindex="0"><code><span class="line"><span class="tok-keyword">import</span> { serve } <span class="tok-keyword">from</span> <span class="tok-string">"./http"</span><span class="tok-punct">;</span></span>
<span class="line"></span>
<span class="line"><span class="tok-comment">// One handler for every route; the router below picks the page.</span></span>
<span class="line line-hl"><span class="tok-keyword">const</span> port <span class="tok-operator">=</span> <span class="tok-function">Number</span>(process.env.<span class="tok-property">PORT</span> <span class="tok-operator">??</span> <span class="tok-number">3000</span>)<span class="tok-punct">;</span></span>
<span class="line"><span class="tok-function">serve</span>({ port, <span class="tok-property">fetch</span>: <span class="tok-function">route</span> })<span class="tok-punct">;</span></span></code></pre>
</figure>
```

## Tabs

Tabs are `role="tab"` buttons in the header with one `<pre role="tabpanel">` each; `tabs.ts` adds the keyboard. Shell lines take `.line-prompt`, which draws a `$` that is never copied.

```html preview
<figure class="code-block" data-theme="dark">
  <div class="code-header">
    <div class="code-tabs" role="tablist" aria-label="Package manager">
      <button class="code-tab" type="button" role="tab" id="pm-bun" aria-controls="pm-bun-panel" aria-selected="true">bun</button>
      <button class="code-tab" type="button" role="tab" id="pm-npm" aria-controls="pm-npm-panel" aria-selected="false" tabindex="-1">npm</button>
      <button class="code-tab" type="button" role="tab" id="pm-pnpm" aria-controls="pm-pnpm-panel" aria-selected="false" tabindex="-1">pnpm</button>
    </div>
    <button class="code-copy" type="button" data-copy aria-label="Copy command">{{icon:copy}}{{icon:check}}</button>
  </div>
  <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: a code block that scrolls sideways must take keyboard focus -->
  <pre role="tabpanel" id="pm-bun-panel" aria-labelledby="pm-bun" tabindex="0"><code><span class="line line-prompt">bun add @perfectline-io/ui</span></code></pre>
  <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: a code block that scrolls sideways must take keyboard focus -->
  <pre role="tabpanel" id="pm-npm-panel" aria-labelledby="pm-npm" tabindex="0" hidden><code><span class="line line-prompt">npm install @perfectline-io/ui</span></code></pre>
  <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: a code block that scrolls sideways must take keyboard focus -->
  <pre role="tabpanel" id="pm-pnpm-panel" aria-labelledby="pm-pnpm" tabindex="0" hidden><code><span class="line line-prompt">pnpm add @perfectline-io/ui</span></code></pre>
</figure>
```

## Line numbers and a diff

Without a header the copy button sits in the top corner. Diff marks are colour, so keep the `+` and `-` in the text when the change matters.

```html preview
<div class="code-block code-numbers" data-theme="dark">
  <button class="code-copy" type="button" data-copy aria-label="Copy code">{{icon:copy}}{{icon:check}}</button>
  <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: a code block that scrolls sideways must take keyboard focus -->
  <pre tabindex="0"><code><span class="line"><span class="tok-tag">&lt;button</span> <span class="tok-attr">class</span>=<span class="tok-string">"btn btn-primary"</span><span class="tok-tag">&gt;</span></span>
<span class="line line-del">  Save changes</span>
<span class="line line-add">  Save and publish</span>
<span class="line"><span class="tok-tag">&lt;/button&gt;</span></span></code></pre>
</div>
```

## Log lines that wrap

```html preview
<figure class="code-block code-wrap" data-theme="dark" style="--code-max: 12rem">
  <!-- biome-ignore lint/a11y/noNoninteractiveTabindex: a code block that scrolls must take keyboard focus -->
  <pre tabindex="0"><code><span class="line"><span class="tok-comment">14:02:07</span>  Cloning git.northwind.dev/web/northwind-web (branch main, commit 7f3a9c2)</span>
<span class="line"><span class="tok-comment">14:02:09</span>  Restored build cache from the last production deploy: 412 MB, 18,204 files, node_modules and .next/cache</span>
<span class="line"><span class="tok-comment">14:02:31</span>  Warning: the image at /public/hero/landing-background-2400w.png is 3.1 MB; resize it or serve it from the image service</span>
<span class="line"><span class="tok-comment">14:02:58</span>  Build finished in 51s</span></code></pre>
</figure>
```

## Classes

| Class | What it does |
|---|---|
| `code` | Inline code: mono, a faint fill and hairline |
| `code-block` | The dark block; set `--code-max` to cap its height and scroll |
| `code-wrap` | With `code-block`: long lines wrap instead of scrolling sideways (logs) |
| `code-header`, `code-title` | Header row with a file name (and an icon) |
| `code-tabs`, `code-tab` | Tabs in the header; `aria-selected="true"` marks the current one |
| `code-copy` | Copy button with a copy and a check icon; `data-copied` shows the check |
| `line` | One line, for the marks below |
| `line-hl`, `line-add`, `line-del` | Highlighted, added and removed lines |
| `line-prompt` | A shell line with a `$` that is not copied |
| `code-numbers` | Numbers every `.line` |
| `tok-keyword`, `tok-string`, `tok-number`, `tok-constant`, `tok-function`, `tok-property`, `tok-attr`, `tok-type`, `tok-tag`, `tok-comment`, `tok-punct`, `tok-operator` | Highlight colours, from theme tokens |
