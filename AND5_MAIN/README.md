# AND5 Angular Web Kit

Short version: [README.md](../README.md). Architecture: [AND5_Angular_Web_Kit_Architecture.md](docs/AND5_Angular_Web_Kit_Architecture.md). All documents: [docs/INDEX.md](docs/INDEX.md). Project standard: [AND5_Project_Standard.md](docs/AND5_Project_Standard.md).

![Astro](https://img.shields.io/badge/Astro-%23BC52EE.svg?style=for-the-badge&logo=astro&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-%233178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%235FA04E.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Markdown](https://img.shields.io/badge/Markdown-%23000000.svg?style=for-the-badge&logo=markdown&logoColor=white)
![Mermaid](https://img.shields.io/badge/Mermaid-%23FF3670.svg?style=for-the-badge&logo=mermaid&logoColor=white)

<hr>

A web framework for static sites with articles. It has three packages: `@and5/md` (Markdown to HTML and the tool `and5-md`, [on npm](https://www.npmjs.com/package/@and5/md)), `@and5/ui` (design tokens and Angular components) and `@and5/astro` (Astro configuration, layouts, SEO). The site gives the texts, the addresses and the pages.

**Status: v0.3.1, the base works, not connected to andrey.fi yet.** 94 tests and 18 browser tests OK (2026-12-23). Details: [Status](#status).

---

## Contents

1. [Features](#features)
2. [Install](#install)
3. [Tech stack](#tech-stack)
4. [The tool and5-md](#tool)
5. [What is converted](#what-is-converted)
6. [Warnings](#warnings)
7. [Front matter](#front-matter)
8. [Design tokens](#tokens)
9. [Angular components](#components)
10. [Use in a site](#use-in-a-site)
11. [Use from code](#use-from-code)
12. [Repository layout](#repository-layout)
13. [Diagrams](#diagrams)
14. [Tests and checks](#checks)
15. [Release](#release)
16. [Status](#status)
17. [License](#license)

---

<a id="features"></a>

## Features

- One Markdown converter for the tool and for the site: the same article gives the same HTML.
- GitHub Markdown: tables, tasks, footnotes, alerts, anchors, also with Russian headings.
- Code colors at build time, Mermaid diagrams, front matter, table of contents.
- Dangerous HTML in an article is removed. Broken links and anchors give a warning with the line.
- Layouts with canonical address, Open Graph, JSON-LD, `sitemap.xml`, RSS and a Pagefind index.
- A page without an Angular component loads no JavaScript file.
- Light and dark theme from one file of CSS variables.
- Home page: menu, side panel, picture with links, shelves of articles, projects, contact block.

---

<a id="install"></a>

## Install

Needs Node.js 24.15 or newer.

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
.\AND5_build.ps1        # npm install (if needed) and npm run build
```

First run, convert a folder with Markdown:

```powershell
node out\md\cli.js F:\DEV_HOME\WEB_Projects\AND5_andrey_fi F:\Temp\html --toc
```

Open the example site: `.\AND5_start.ps1` (the same as `npm run dev`).

---

<a id="tech-stack"></a>

## Tech stack

| Layer | Choice |
|---|---|
| Site build | Astro 7.5.2, static HTML |
| Components | Angular 22.3.3, as islands through `@analogjs/astro-angular` 3.2.0 |
| Markdown | `unified` 11 with remark and rehype, GFM |
| Code colors | Shiki 4.6.1, at build time |
| Diagrams | Mermaid 13.0.0, in the browser |
| Search | Pagefind 1.6.0, index at build time |
| Language | TypeScript 6.0.3, strict. Node.js 24.15 or newer |
| Tests | Vitest 5.1.2, puppeteer-core 26.2.0 with Edge |

Island: an interactive component on a page that is otherwise static HTML.

---

<a id="tool"></a>

## The tool and5-md

```text
and5-md <INPUT_FILE | INPUT_FOLDER> <OUTPUT_FOLDER> [options]
and5-md <INPUT_FILE | INPUT_FOLDER> --check [options]
```

| Option | Meaning |
|---|---|
| `--check` | Only check, write nothing |
| `--toc` | Add a table of contents (headings of level 2 and 3) |
| `--fragment` | Only the HTML of the article, without `<html>`, CSS and scripts |
| `--lang <code>` | Language of pages without `lang`: `en` (default), `ru`, `fi` |
| `--html <mode>` | HTML inside Markdown: `safe` (default) or `trusted` |
| `--site <url>` | Home page of the site: links of the breadcrumbs, tags and author, footer with links |
| `--site-name <text>` | Name in the footer: `© <year> <text>` |
| `--drafts` | Convert pages with `draft: true` too |
| `--strict` | Exit code 1 also for warnings |
| `--help`, `--version` | Help, version |

In this repository: `node out\md\cli.js ...`. In a project with the package: `npx and5-md ...`.

```powershell
node out\md\cli.js F:\DEV_HOME\AI_Projects\AND5_AI_Agent_SDK F:\Temp\sdk_html --toc
```

Result:

```text
<OUTPUT_FOLDER>\<sub>\<page>.html     one HTML file for each .md file
<OUTPUT_FOLDER>\<sub>\<image>         local images and linked files of the input folder
<OUTPUT_FOLDER>\and5-article.css      tokens and styles
<OUTPUT_FOLDER>\fonts\                Inter and Fragment Mono for the styles, with their licenses
<OUTPUT_FOLDER>\mermaid.min.js        only when a page has a diagram
```

Page: contents bar at the top of the window (`--toc`), head (breadcrumbs, tags, title, author bar), text with a copy button in each code block, `description` as a big quote at the end with the author under it, footer (only with `--site`). The page uses the theme that the user selected on the home page: `localStorage` key `and5-theme` = `light` or `dark`; no value = theme of the system.

Exit code: `0` all pages converted, `1` a page failed or a warning with `--strict`, `2` wrong arguments or input not found. A bad page does not stop the other pages.

- The pages work from the disk: no server, no network.
- Hidden folders, `node_modules`, `dist`, `vendor` and the output folder are skipped.
- Files outside of the input folder are never copied.
- `.mdx` files are not converted: only Astro can build them.

> [!NOTE]
> Old files in the output folder stay there. Delete the folder yourself when a page was renamed or deleted.

---

<a id="what-is-converted"></a>

## What is converted

| Markdown | HTML |
|---|---|
| `## Heading` | `<h2 id="heading">` by the GitHub rules, also for Russian text, with a link to itself |
| `> [!NOTE]` and `TIP`, `IMPORTANT`, `WARNING`, `CAUTION` | `<div class="and5-alert and5-alert--note">` with a title in the language of the page |
| Code block with a language | `<figure class="and5-code">`, colors as classes `and5-tk-...` |
| ` ```ts title="api.ts" ` | The same with the title `<figcaption>` |
| `mermaid` block | `<figure class="and5-diagram"><pre class="mermaid">`, the browser draws it |
| Table | `<div class="and5-table"><table>`: a wide table scrolls in its own box |
| `- [x]`, `~~text~~`, `[^1]` | Task, deleted text, footnote |
| `[text](other.md#part)` | `other.html#part` in the tool, `../other/#part` in the site |
| `[text](https://...)` | The same link with `rel="noopener"` |
| `![text](a.png)` | `<img>` with lazy loading from the second image on |
| `<a id="part"></a>`, `<kbd>`, `<details>` and other safe HTML | Stays |
| `<div class="and5-callout">` | Stays: a grey callout block |
| `<script>`, `<style>`, `<iframe>`, `<form>`, `onclick`, `style=`, `javascript:` | Removed with a warning |

There are no `style` attributes in the HTML of an article. A strict `Content-Security-Policy` blocks such attributes.

> [!WARNING]
> `--html trusted` switches the cleaning off. Use it only for texts that you wrote yourself, never for texts of an AI agent or of other people.

---

<a id="warnings"></a>

## Warnings

Line format: `WARN  <file>:<line> <rule>: <text>`. The Astro build prints the same warnings with `[and5]`, without the line and without the rules that need other files.

| Rule | When | In Astro |
|---|---|---|
| `front-matter` | A known field has a wrong type | The schema stops the build |
| `html-removed` | Dangerous HTML was removed | yes |
| `unknown-language` | No syntax colors for this language | yes |
| `image-alt` | An image has no text | yes |
| `missing-anchor` | `#part` does not exist in this page or in the linked page | this page only |
| `missing-file` | The linked page or file does not exist | no |
| `file-not-copied` | The link goes out of the input folder, to a folder or to an `.mdx` file | no |

---

<a id="front-matter"></a>

## Front matter

Front matter: the block with `---` at the start of the file, in YAML.

```yaml
---
title: All Markdown elements
description: Each element that the converter knows, on one page.
date: 2026-12-17
tags: [markdown, demo]
lang: en
---
```

| Field | Tool | Site | Use |
|---|---|---|---|
| `title` | optional: else the first heading, else the file name | required, up to 110 characters | `<title>`, heading |
| `description` | optional | required, up to 300 characters | Search engines, link preview, big quote at the end of the page |
| `date` | optional | required | Date of the article, order in lists |
| `updated` | optional | optional | Date of the change, in the author bar |
| `tags` | optional | required, at least one | Tag pages |
| `lang` | optional, `--lang` | required: `en`, `ru`, `fi` | `<html lang>`, texts of alerts |
| `draft` | optional | optional | `true`: the page is not made |
| `section`, `section_title` | optional | optional | Breadcrumbs "Blog / <section_title or section>" |
| `author`, `author_role`, `author_initials` | optional | optional, else the author of the site | Author bar under the title, the same circle, name and role under the big quote; initials else from `author` |

In the site a wrong or missing field stops the build. In the tool a wrong field gives a warning, broken YAML gives `FAIL`.

---

<a id="tokens"></a>

## Design tokens

Token: a named design value. All tokens are in `src\AND5_Kit\ui\styles\tokens.css` as CSS variables. The file works without Angular.

| Group | Variables |
|---|---|
| Surfaces and text | `--and5-bg`, `--and5-surface`, `--and5-border`, `--and5-text`, `--and5-text-muted` |
| Actions | `--and5-accent`, `--and5-accent-strong`, `--and5-on-accent` |
| Messages | `--and5-note`, `--and5-tip`, `--and5-important`, `--and5-warning`, `--and5-caution` |
| Code | `--and5-code-bg`, `--and5-code-text`, `--and5-code-keyword`, `--and5-code-string`, ... |
| Fonts | `--and5-font-text`, `--and5-font-code`, `--and5-size-...`, `--and5-line-...` |
| Distances | `--and5-space-1` .. `--and5-space-6`, `--and5-radius`, `--and5-width-text`, `--and5-width-page` |

Each color has a light and a dark value: `light-dark(#fbfcfe, #0e141f)`. The setting of the system selects one. `<html data-theme="dark">` overrides it.

A site changes a value in its own CSS file, after `tokens.css`:

```css
:root {
    --and5-accent: light-dark(#0f766e, #5eead4);
}
```

---

<a id="components"></a>

## Angular components

| Component | Import | Inputs |
|---|---|---|
| `<button and5Button>` | `@and5/ui/button` | `kind`: `primary` or `secondary` |
| `<and5-contact-form>` | `@and5/ui/contact-form` | `endpoint` (required), `labels` (texts, English by default) |

The form checks the fields, then sends `{ "name", "email", "message" }` as JSON with `POST` to `endpoint`. Each 2xx answer means "sent". After an error the text of the user stays in the form.

Rules for a new component:

- Standalone, signals, `OnPush`. No `zone.js`.
- Its own folder in `src\AND5_Kit\ui\src\lib\` and its own entry in `exports` of `src\AND5_Kit\ui\package.json`.
- Inputs are plain data: Astro writes them into the HTML. A function cannot be an input of an island.
- No addresses, no business logic. Texts are inputs.
- `window` and `localStorage` only in `afterNextRender` or in an event: the component also runs in Node.js at build time.
- Colors and distances only from the tokens.

---

<a id="use-in-a-site"></a>

## Use in a site

1. Install the three `.tgz` files, Angular and Astro. The complete list of packages is in [Dependencies of a site](#site-dependencies).
2. `astro.config.mjs`:

```js
import { defineAnd5Site } from '@and5/astro';

export default defineAnd5Site({ site: 'https://andrey.fi', lang: 'ru' });
```

3. `src\content.config.ts`: one article is one folder `<slug>\index.md` with its images.

```ts
import { ArticleSchema } from '@and5/astro/schema';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

export const collections = {
    blog: defineCollection({
        loader: glob({ base: './src/content/blog', pattern: '**/index.{md,mdx}' }),
        schema: ArticleSchema,
    }),
};
```

4. Copy `tsconfig.json`, `tsconfig.app.json` and the pages from `src\AND5_Kit\demo\src\pages\`. Change the names in `src\site.ts`.
5. Put the icon of the site into `public\favicon.svg`.
6. `npx astro build` makes the site in `dist\` of your site project. The demo writes it to `AND5_MAIN\out\site\`. After an update of `@and5/md` use `npx astro build --force`: Astro keeps the ready HTML of the articles in `.astro\` and does not see a new converter.

| Option of `defineAnd5Site` | Default | Meaning |
|---|---|---|
| `site` | required | Canonical address |
| `lang` | `en` | Language for texts of articles without `lang` |
| `html` | `safe` | Cleaning of HTML in `.md` articles |
| `astro` | `{}` | Other Astro options, for example more integrations |

| Part | Import | Use |
|---|---|---|
| `BaseLayout.astro` | `@and5/astro/layouts/BaseLayout.astro` | Frame of each page: `<head>`, header, footer |
| `ArticleLayout.astro` | `@and5/astro/layouts/ArticleLayout.astro` | Page of an article, see [Article page](#article-page) |
| `AND5_HomeLayout.astro` | `@and5/astro/layouts/AND5_HomeLayout.astro` | Home page, see [Home page](#home-page) || `selectArticles`, `listTags`, `getTagSlug` | `@and5/astro/articles` | Articles without drafts, tag pages |
| `ArticleSchema` | `@and5/astro/schema` | Fields of an article |
| `buildArticleJsonLd`, `formatDate`, ... | `@and5/astro/seo` | JSON-LD, dates, addresses |

> [!WARNING]
> Astro does not hide drafts. Give each result of `getCollection` to `selectArticles`: for pages, lists, tags and RSS.

An Angular component on a page:

```astro
---
import { And5ContactForm } from '@and5/ui/contact-form';
---

<And5ContactForm endpoint="/api/contact" client:visible />
```

Inside an article the same works in `index.mdx`. Use `.mdx` only for an article with a component: an `.mdx` file is code, it is not cleaned.

<a id="article-page"></a>

### Article page

`ArticleLayout.astro` has the same design as a page of `and5-md`: contents bar, breadcrumbs, tags, title, author bar, text, `description` as a big quote with the author, footer. `@and5/md` makes this HTML for both. The page has no header of the site: the breadcrumbs and the footer lead back.

| Prop | Default | Use |
|---|---|---|
| `article`, `headings`, `pluginData` | required | Results of `getCollection` and `render` |
| `siteName`, `navigation` | required | Footer |
| `author`, `authorRole` | `author` is required | For articles without `author` and `author_role` |
| `homePath`, `blogPath` | `/`, `/blog/` | Links of the author and of the breadcrumbs |
| `tagsPath` | no links | Folder of the tag pages, for example `/tags/` |
| `sectionPath` | no link | Start of the address of a section, for example `/#shelf-` |

<a id="home-page"></a>

### Home page

Example: `src\AND5_Kit\demo\src\pages\index.astro`. All texts, links and pictures are props.

| Part | Import | Use |
|---|---|---|
| `AND5_HomeLayout.astro` | `@and5/astro/layouts/...` | Frame: menu, profiles, theme button, side panel, heading, footer. Slots: default, `contact`, `head` |
| `AND5_HomeHero.astro` | `@and5/astro/components/...` | Main picture. `spots`: links on it, in pixels of the picture |
| `AND5_HomeShelf.astro` | `@and5/astro/components/...` | Articles of one topic in a line that scrolls. No thumbnail: a drawn picture `ai`, `video`, `cpp`, `seo`, `web`, `php` or `tools` |
| `AND5_HomeProjects.astro` | `@and5/astro/components/...` | List of projects |
| `AND5_HomeContact.astro` | `@and5/astro/components/...` | Subject and message. Opens the mail program, needs no server |
| `HomeArticle`, `HomeProject`, ... | `@and5/astro/and5-home` | Types of the data |
| `and5-home.css` | `@and5/astro/styles/and5-home.css` | The style, the layout loads it. All rules are inside `.and5-home` |

Put the shelves into `<section class="and5-home__section">`: it gives the distances.

The home page has its own values for `--and5-bg`, `--and5-text` and other tokens. A site changes them with the selector `.and5-home`, not `:root`.

Theme: all pages use the `localStorage` key `and5-theme`. `AND5_ThemeScript.astro` applies it, `ThemeToggle.astro` saves it.

Names: new files, classes and keys have the prefix `AND5_` or `and5-`.

<a id="site-dependencies"></a>

### Dependencies of a site

| Package | Version |
|---|---|
| `@and5/md`, `@and5/ui`, `@and5/astro` | Files `and5-...-0.3.1.tgz`, all three |
| `astro` | 7.5.2 |
| `@angular/animations`, `common`, `compiler`, `compiler-cli`, `core`, `language-service`, `platform-browser`, `platform-server` | 22.3.3 |
| `@angular/build` | 22.3.2 |
| `rxjs`, `tslib`, `typescript` | 7.8.2, 2.9.1, 6.0.3 |
| `@astrojs/rss` | 4.0.20, only for RSS |

---

<a id="use-from-code"></a>

## Use from code

```ts
import { convertPath, renderMarkdown } from '@and5/md';

const result = await renderMarkdown('# Title\n\nText', { lang: 'en' });
console.log(result.title, result.html, result.warnings);

const { items } = await convertPath('docs', 'html', { hasToc: true });
```

| Function | Result |
|---|---|
| `renderMarkdown(source, options, filePath)` | HTML of the article, title, front matter, headings, links, warnings |
| `convertPath(input, outputDir, options)` | Converts files, the same work as the tool |
| `renderMarkdown`, `renderPage` from `@and5/md/browser` | The same functions for a page in the browser, without Node.js and without WebAssembly; colors for common languages only. Example: the preview of AND5 FMS |
| `renderPage(result, options)` | Complete HTML file |
| `createMdPlugins(options)` | Plugins for another remark and rehype pipeline |

`links` in the options: `file` (`other.html`), `folder` (`../other/`) or `keep`.

---

<a id="repository-layout"></a>

## Repository layout

```text
AND5_Angular_Web_Kit\                      git root = AND5_ROOT
├── README.md                              short description
├── LICENSE                                MIT License
├── CLAUDE.md                              rules for Claude sessions
├── .gitignore, .gitattributes
├── .github\workflows\ci.yml               CI: build and tests
└── AND5_MAIN\                             the stage (like AWC stage)
    ├── README.md                          this file
    ├── AND5_aw.ps1                        one entry: AND5_aw.ps1 start|build|check|release (like AWC aw)
    ├── AND5_initenv.ps1, AND5_build.ps1, AND5_start.ps1, AND5_check.ps1, AND5_release.ps1
    ├── package.json                       the one package.json: workspaces, scripts, versions
    ├── node_modules\                      the one node_modules (not in Git)
    ├── angular.json                       build of the library ui
    ├── docs\                              INDEX.md, AND5_Project_Standard.md, Architecture
    ├── src\
    │   ├── solution\kit.json              solution definition
    │   ├── image\                         shared images and icons
    │   └── AND5_Kit\
    │       │   (each module also has module.json and package.json)
    │       ├── md\
    │       │   ├── src\cli.ts             the tool and5-md
    │       │   ├── src\convert.ts         files and folders, links between pages
    │       │   ├── src\render.ts, page.ts one text to HTML, complete page
    │       │   ├── src\plugins.ts         the one list of plugins
    │       │   ├── src\plugins\           alerts, code, headings, HTML, links, tables
    │       │   ├── styles\article.css     styles of the HTML
    │       │   └── tests\                 unit tests, fixtures\<name>.md and <name>.expected.html
    │       ├── ui\
    │       │   ├── styles\tokens.css      design tokens, the only source
    │       │   └── src\lib\<component>\   Angular components
    │       ├── astro\
    │       │   ├── src\                   configuration, article fields, SEO, Pagefind
    │       │   ├── styles\and5-home.css   style of the home page
    │       │   └── layouts\, components\  Astro files
    │       └── demo\                      example site, tests\e2e\ browser tests
    ├── tools\                             build-ts, link-out, release, check_docs
    ├── tests\                             only tests over several modules: parity with Astro
    └── out\                               all build output (not in Git)
        ├── site\                          the demo site
        ├── ui\, md\, astro\               ready packages, each with its package.json
        └── releases\                      and5-<package>-<version>.tgz
```

Not in Git: `node_modules\`, `out\`, `.astro\`, `.angular\`, `local\`. There are no `dist\` folders: all build output is in `out\`.

Scripts (all in `AND5_MAIN\`, all start with `AND5_`): `AND5_aw.ps1`, `AND5_initenv.ps1`, `AND5_build.ps1`, `AND5_start.ps1`, `AND5_check.ps1`, `AND5_release.ps1`. The project standard is in [AND5_Project_Standard.md](docs/AND5_Project_Standard.md).

---

<a id="diagrams"></a>

## Diagrams

### 1. Packages

```mermaid
flowchart TD
    SITE["Site: andrey.fi or demo"]:::pub
    AST["@and5/astro<br/>configuration, layouts, SEO"]:::dev
    MD["@and5/md<br/>Markdown to HTML"]:::dev
    UI["@and5/ui<br/>Angular components"]:::dev
    TOK["tokens.css"]:::data
    CLI["Tool and5-md"]:::pub

    SITE --> AST
    SITE -->|"islands"| UI
    AST --> MD
    CLI --> MD
    UI --> TOK
    MD -->|"copy at build time"| TOK

    classDef dev fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef pub fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef data fill:#F3E8FF,stroke:#9333EA,color:#3B0764
```

### 2. From Markdown to HTML

```mermaid
flowchart TD
    S["File .md"]:::data --> F["Front matter<br/>parseFrontMatter"]:::dev
    F --> P["Markdown tree<br/>remark-parse, remark-gfm"]:::dev
    P --> A["remarkAlerts<br/>remarkCodeTitle"]:::dev
    A --> H["rehypeHtml<br/>parses and cleans HTML"]:::warn
    H --> I["rehypeHeadings<br/>rehypeCode<br/>rehypeTables"]:::dev
    I --> L["rehypeLinks<br/>links, images, anchors"]:::dev
    L --> R["HTML of the article"]:::pub
    R --> T["Tool: renderPage<br/>file .html"]:::pub
    R --> W["Astro: ArticleLayout<br/>folder with index.html"]:::pub

    classDef dev fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef warn fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    classDef pub fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef data fill:#F3E8FF,stroke:#9333EA,color:#3B0764
```

### 3. Build of a site

```mermaid
flowchart TD
    M["index.md, index.mdx<br/>src/content/blog"]:::data --> Z{"ArticleSchema:<br/>fields correct?"}:::dev
    Z -->|"no"| X["The build stops"]:::warn
    Z -->|"yes"| D{"draft: true?"}:::dev
    D -->|"yes"| K["Not published<br/>selectArticles"]:::warn
    D -->|"no"| P["Plugins of @and5/md"]:::dev
    P --> L["ArticleLayout<br/>title, contents, JSON-LD"]:::dev
    C["Angular component<br/>of @and5/ui, only in .mdx"]:::data --> L
    L --> H["Site folder: static HTML"]:::pub
    H --> S["sitemap-index.xml"]:::pub
    H --> F["Pagefind index"]:::pub

    classDef dev fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef warn fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    classDef pub fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef data fill:#F3E8FF,stroke:#9333EA,color:#3B0764
```

### 4. States of the contact form

```mermaid
stateDiagram-v2
    [*] --> edit
    edit --> edit : send with wrong fields, errors are shown
    edit --> sending : send, all fields correct
    sending --> sent : answer 2xx
    sending --> failed : other answer, no connection, 15 s
    failed --> sending : send again
    sent --> [*]

    classDef dev fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef wait fill:#FEF3C7,stroke:#D97706,color:#422006
    classDef pub fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef warn fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    class edit dev
    class sending wait
    class sent pub
    class failed warn
```

---

<a id="checks"></a>

## Tests and checks

| Command | What it checks |
|---|---|
| `npm test` | Builds `@and5/md`, then all tests without a browser |
| `npm run test:e2e` | The built demo in Edge or Chrome. Another browser: variable `AND5_BROWSER` |
| `npm run types` | TypeScript types |
| `npm run format` | Formats the code (Prettier) |
| `npm run check` | All of this in the correct order |

| Test file | What it proves |
|---|---|
| `src\AND5_Kit\md\tests\convert.fixtures.test.ts` | 12 Markdown files give exactly the saved HTML |
| `src\AND5_Kit\md\tests\render.test.ts` | Front matter, 15 attacks with HTML, warnings, links, page |
| `src\AND5_Kit\md\tests\cli.test.ts` | The built tool: files, exit codes, drafts, broken links |
| `src\AND5_Kit\astro\src\AND5_Kit\astro.test.ts` | Article fields, drafts, tags, JSON-LD |
| `tests\parity.test.ts` | The tool and Astro give the same HTML |
| `src\AND5_Kit\demo\tests\e2e\demo.test.ts` | Home page, article page, diagram, theme, form, width of a phone, no draft in the build |

A new Markdown case:

1. Write `src\AND5_Kit\md\tests\fixtures\<name>.md`.
2. `npm run test:update` writes `<name>.expected.html`.
3. Read the new HTML. The test only protects what you checked here.

---

<a id="release"></a>

## Release

1. Set the new version in `package.json` of all three packages: `npm run release` packs all three and stops at the first file that exists. Set the new versions also in `dependencies`: `@and5/md` in `@and5/astro`, `@and5/md` and `@and5/astro` in the demo.
2. `npm run check`
3. `npm run release` packs `out\md`, `out\astro`, `out\ui` and writes `out\releases\and5-<package>-<version>.tgz`. An existing version is not overwritten.
4. In the site: `npm install <path to the three files>`.

Only `@and5/md` is on npm: [www.npmjs.com/package/@and5/md](https://www.npmjs.com/package/@and5/md) (`publishConfig`, own `README.md`, `LICENSE`). Only the owner publishes, a version cannot be replaced later:

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
npm login
npm publish .\out\releases\and5-md-0.3.1.tgz
```

---

<a id="status"></a>

## Status

| Part | State |
|---|---|
| Converter and tool | Ready, tested. 26 real documents converted without a warning (2026-12-17) |
| Tokens, styles, light and dark theme | Ready, checked in Edge |
| Components `button`, `contact-form` | Ready, tested in Edge with a replacement for the server |
| Astro configuration, layouts, tags, RSS, sitemap | Ready, demo: 13 pages |
| Installation from `.tgz` in an empty project | Tested 2026-12-17 |
| Pagefind index | Is made. The search page is not written |
| Other components: field, dialog, message, table, comments, search | Not started |
| Connection to `andrey.fi` | Not started |

Measured in the demo (gzip):

| Page | HTML | JavaScript files |
|---|---|---|
| List | 1.9 to 2.3 KB | 0 |
| Home page | 4.8 KB | 0 |
| Article without a component and without a diagram | 4.2 KB | 0 |
| Page with the Angular form | 5.1 to 5.9 KB | 57 KB |
| Article with a Mermaid flowchart | 4.6 KB | 187 KB in total |

An article also loads its fonts: 71 to 149 KB, one time for the site.

### Known limits

- Mermaid draws in the browser. Without JavaScript the reader sees the text of the diagram.
- The background of a diagram is white in the dark theme too.
- `Content-Security-Policy`: the article has no `style` attributes, but the pages have inline scripts and styles of Astro and Angular. They need hashes. Not tested.
- Images in HTML form (`<img src="a.png">`) are not optimized by Astro. Use `![text](a.png)`.
- The tool does not delete old files in the output folder.

---

<a id="license"></a>

## License

Copyright (c) 2026 Andrey Naralchuk. MIT License: use, change and distribution are allowed, the copyright notice and the license text must stay. Full text: [`LICENSE`](../LICENSE).

Libraries of other authors (npm) keep their own licenses. The fonts Inter and Fragment Mono in `src\AND5_Kit\md\styles\fonts\` have the SIL Open Font License 1.1, the texts are next to them.
