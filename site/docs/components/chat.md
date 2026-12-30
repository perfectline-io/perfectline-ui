---
title: Chat
description: A conversation: own messages, answers, days and new ones.
module: chat
---

For a conversation with an assistant, a teammate or support. Answers fill the line, because they are long; the reader's own words stand in a box at the end. Give `chat` a height, and it scrolls by itself.

## Conversation

Part the days with a `divider-label`. A `chat-message` holds text, a `prose` block, buttons or cards.

```html preview
<div class="chat" role="log" aria-label="Chat with Nadia">
  <div class="divider-label">Tuesday, 3 March</div>
  <div class="chat-message chat-own">Is the invoice export ready to ship?</div>
  <div class="chat-message">
    <span class="chat-meta">Nadia, 14:05</span>
    <p>Almost. The CSV opens in every spreadsheet we tried, and the PDF still cuts long addresses.</p>
  </div>
  <div class="divider-label">Today</div>
  <div class="chat-message">
    <span class="chat-meta">Nadia, 09:12</span>
    <p>Long addresses wrap now. It can go out.</p>
  </div>
</div>
```

## New messages below

When something arrives while the reader is further up, leave the text where it is and show the button. It sticks to the bottom edge and takes no room.

```html preview
<div class="chat" role="log" aria-label="Chat about the release" tabindex="0" style="height: 11rem">
  <div class="chat-message"><span class="chat-meta">Omar, 10:20</span><p>The build is green on all three systems. I start with the release notes and send you a draft before lunch.</p></div>
  <div class="chat-message chat-own">Leave out the part about the beta.</div>
  <div class="chat-message"><span class="chat-meta">Omar, 10:41</span><p>Done. The draft has four sections and links every fix to its issue.</p></div>
  <div class="chat-jump"><button class="btn btn-sm" type="button">{{icon:arrow-down}}New message</button></div>
</div>
```

## Classes

| Class | What it does |
|---|---|
| `chat` | The log: a column that scrolls |
| `chat-message` | One message, across the whole line |
| `chat-own` | With `chat-message`: the reader's own words, in a box at the end |
| `chat-meta` | Who and when, small and quiet |
| `chat-jump` | Last in the log: holds the button for what came in below |
