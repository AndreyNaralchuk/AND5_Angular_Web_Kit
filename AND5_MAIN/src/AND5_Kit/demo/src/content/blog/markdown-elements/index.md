---
title: All Markdown elements
description: Each element that the converter knows, on one page.
date: 2026-12-17
tags: [markdown, demo]
lang: en
section: markdown
section_title: Markdown
---

This page shows each element. The text is in **bold**, *italic*, ~~deleted~~ and `code`. Press <kbd>Ctrl</kbd>+<kbd>C</kbd> to copy.

## Alerts

> [!NOTE]
> A note gives extra information.

> [!WARNING]
> A warning tells what can go wrong.

## Code

```ts title="greet.ts"
// Says hello to one person.
export function greet(name: string): string {
    return `Hello, ${name}!`;
}
```

## Table

| Part | Package | Size, KB |
|---|---|--:|
| Converter | `@and5/md` | 12 |
| Components | `@and5/ui` | 9 |

## Diagram

```mermaid
flowchart LR
    MD["article.md"] --> KIT["@and5/md"] --> HTML["index.html"]
    style KIT fill:#DBEAFE,stroke:#2563EB,color:#172554
```

## Image

![Four layers of the framework, the design tokens at the bottom](./layers.svg)

## Links and footnotes

The next article is [about tables and code](../tables-and-code/index.md#tables). A footnote is here[^1].

- [x] Task that is done
- [ ] Task that is open

[^1]: The footnote text is at the end of the page.
