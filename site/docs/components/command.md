---
title: Command palette
description: A search-first dialog for jumping to pages and running actions from the keyboard.
module: command
---

Use a command palette in apps with many pages or actions, opened with ⌘K or Ctrl K and a search button in the header. It is a dialog near the top of the screen: a search field, grouped options and a line of key hints.

## Palette

A `<div class="modal command">` draws it in place; this is how it looks when open.

```html preview
<div class="modal command">
  <label class="command-search">
    {{icon:search}}
    <input type="text" placeholder="Search projects and actions" aria-label="Search projects and actions" value="dep">
  </label>
  <div class="command-list menu" role="listbox" aria-label="Results">
    <p class="menu-label">Projects</p>
    <a class="menu-item" role="option" href="/deploy-hooks" aria-selected="true">{{icon:folder}}deploy-hooks</a>
    <a class="menu-item" role="option" href="/docs-deploy">{{icon:folder}}docs-deploy</a>
    <p class="menu-label">Actions</p>
    <button class="menu-item" role="option" type="button">{{icon:arrow-right}}Open deployments<span class="menu-kbd">G D</span></button>
    <button class="menu-item" role="option" type="button">{{icon:plus}}New deployment</button>
  </div>
  <div class="command-footer">
    <span><kbd>↑↓</kbd>move</span>
    <span><kbd>↵</kbd>open</span>
    <span><kbd>esc</kbd>close</span>
  </div>
</div>
```

## Markup

The palette is a `<dialog class="modal command">`, opened like any dialog. The list follows the combobox pattern: the input controls the list, the option under the keyboard has `aria-selected="true"`, and the input's `aria-activedescendant` points to it. Filtering and arrow keys need a few lines of script of your own; the classes only draw it.

```html preview
<button class="btn btn-ghost" commandfor="palette" command="show-modal" type="button">{{icon:search}}Search<span class="menu-kbd">⌘K</span></button>

<dialog class="modal command" id="palette" closedby="any" aria-label="Command palette">
  <label class="command-search">
    {{icon:search}}
    <input type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant="palette-1" placeholder="Search projects and actions" aria-label="Search projects and actions" autofocus>
  </label>
  <div class="command-list menu" id="palette-list" role="listbox" aria-label="Results">
    <a class="menu-item" role="option" id="palette-1" href="/deploy-hooks" aria-selected="true">{{icon:folder}}deploy-hooks</a>
    <a class="menu-item" role="option" id="palette-2" href="/docs-deploy">{{icon:folder}}docs-deploy</a>
  </div>
  <p class="command-empty" hidden>No results for that search.</p>
</dialog>
```

## Classes

| Class | What it does |
|---|---|
| `command` | With `modal`: a dialog placed 12% down the screen, staying at the top on phones |
| `command-search` | The search row: icon and a borderless input, with a 2px focus line |
| `command-list` | The scrolling list of options; add `menu` for the item styles |
| `command-empty` | The message when nothing matches |
| `command-footer` | A line of key hints at the bottom; its `<kbd>` elements are drawn as small keys |
