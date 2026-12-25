# @and5/md

Markdown to HTML: a ready page for people, a clean fragment for your site. One converter for the command line, for Node.js and for the browser.

- **GitHub Markdown:** tables, tasks, footnotes, alerts (`> [!NOTE]`), heading anchors, also for Cyrillic headings.
- **Safe by default:** scripts, styles, iframes, event handlers and `javascript:` links of the author are removed, each with a warning.
- **Code colors** as CSS classes (Shiki). The HTML of an article has no `style` attributes, so a strict `Content-Security-Policy` is possible.
- **Mermaid diagrams**, front matter, table of contents, reading time, light and dark theme.
- **Checks:** missing files, missing anchors, images without a text, with the file and the line.
- **Offline:** the pages work from the disk. No server, no request to another site.

## Install

```bash
npm install @and5/md
```

Needs Node.js 24.15 or newer. ES modules only. Types for TypeScript are included.

## Command line

```bash
npx and5-md docs html --toc     # a folder: one .html for each .md file, with images and linked files
npx and5-md README.md html      # one file
npx and5-md docs --check        # only check, write nothing
```

Without an installation use the full name: `npx @and5/md docs html`. The name `and5-md` alone works only in a project that has the package.

| Option | Meaning |
|---|---|
| `--check` | Only check, write nothing |
| `--toc` | Add a table of contents (headings of level 2 and 3) |
| `--fragment` | Only the HTML of the article, without `<html>`, CSS and scripts |
| `--lang <code>` | Language of pages without `lang` in the front matter: `en` (default), `ru`, `fi` |
| `--html <mode>` | HTML inside Markdown: `safe` (default) or `trusted` |
| `--site <url>` | Home page of the site: links of the breadcrumbs, tags and author, footer with links |
| `--site-name <text>` | Name in the footer |
| `--drafts` | Convert pages with `draft: true` too |
| `--strict` | Exit code 1 also for warnings |

Exit code: `0` all pages converted, `1` a page failed (or a warning with `--strict`), `2` wrong arguments or input not found. A bad page does not stop the others.

Hidden folders, `node_modules`, `dist`, `vendor` and the output folder are skipped. A file outside of the input folder is never copied. Old files in the output folder stay there.

## Node.js

```js
import { renderMarkdown } from '@and5/md';

const result = await renderMarkdown('# Hello\n\n> [!TIP]\n> Text\n\n<script>alert(1)</script>');

console.log(result.html); // the HTML of the article
console.log(result.title); // "Hello"
console.log(result.warnings); // [{ rule: 'html-removed', message: '...', line: 6 }]
```

| Function | Use |
|---|---|
| `renderMarkdown(source, options?, filePath?)` | One text to the HTML of an article. Result: `html`, `title`, `frontMatter`, `headings`, `images`, `links`, `ids`, `hasMermaid`, `words`, `readingMinutes`, `warnings` |
| `renderPage(result, options)` | A complete HTML page around the result |
| `convertPath(input, outputDir, options?)` | The same as the command line: a file or a folder |
| `createMdPlugins(options?)` | The remark and rehype plugins, for example for Astro |

| Option of `renderMarkdown` | Default | Values |
|---|---|---|
| `html` | `safe` | `safe`: HTML of the author is cleaned. `trusted`: it stays as it is |
| `links` | `file` | `file`: `other.md` becomes `other.html`. `folder`: `../other/`. `keep`: no change |
| `lang` | `en` | Language of the added texts, when the front matter has no `lang` |

> [!WARNING]
> `trusted` switches the cleaning off. Use it only for texts that you wrote yourself, never for texts of other people or of an AI.

## Browser

`@and5/md/browser` has `renderMarkdown` and `renderPage` without any module of Node.js and without WebAssembly. Use it with a bundler (Vite, esbuild, Angular). A code language is a separate file that loads on demand.

```js
import { renderMarkdown } from '@and5/md/browser';
import '@and5/md/styles/tokens.css';
import '@and5/md/styles/article.css';

const { html } = await renderMarkdown(text, { links: 'keep' });
document.querySelector('.and5-article').innerHTML = html;
```

A diagram stays a `<pre class="mermaid">`: your page draws it with the package `mermaid`.

## Styles

| File | Use |
|---|---|
| `@and5/md/styles/tokens.css` | Colors, fonts and distances as CSS variables, for the light and the dark theme |
| `@and5/md/styles/article.css` | Text, code, tables, alerts of an article in `<main class="and5-article">` |
| `@and5/md/styles/article-head.css` | Design of the complete page: head, contents bar, author, fonts |

The system selects the theme. `<html data-theme="dark">` or `light` overrides it. Change a value in your own CSS after `tokens.css`:

```css
:root {
    --and5-accent: light-dark(#0f766e, #5eead4);
}
```

## Front matter

```yaml
---
title: All Markdown elements
description: Each element that the converter knows, on one page.
date: 2026-12-17
tags: [markdown, demo]
lang: en
author: Jane Doe
---
```

All fields are optional: `title`, `description`, `date`, `updated`, `tags`, `lang`, `draft`, `section`, `section_title`, `author`, `author_role`, `author_initials`. Other fields are in `frontMatter.data`. A wrong type gives a warning, broken YAML is an error.

## Limits

- `.mdx` files are not converted.
- Mermaid draws in the browser. Without JavaScript the reader sees the text of the diagram.
- The page of `renderPage` has inline scripts (theme, copy button, contents bar). A strict `Content-Security-Policy` needs their hashes.
- Version 0.x: a minor version can change the HTML and the CSS classes.

## License

[MIT](LICENSE), Copyright (c) 2026 Andrey Naralchuk.

The fonts in `styles/fonts` are not under MIT. Inter and Fragment Mono have the SIL Open Font License 1.1, the texts are next to them: `Inter-OFL.txt`, `FragmentMono-OFL.txt`. The command line copies the texts together with the fonts.
