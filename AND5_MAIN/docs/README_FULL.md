# AND5 Angular Web Kit - full description

Short version: [README.md](../../README.md).

![TypeScript](https://img.shields.io/badge/TypeScript-%233178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%235FA04E.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-%23BC52EE.svg?style=for-the-badge&logo=astro&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![PowerShell](https://img.shields.io/badge/PowerShell-%235391FE.svg?style=for-the-badge&logo=powershell&logoColor=white)
![Markdown](https://img.shields.io/badge/markdown-%23000000.svg?style=for-the-badge&logo=markdown&logoColor=white)
![Mermaid](https://img.shields.io/badge/Mermaid-%23FF3670.svg?style=for-the-badge&logo=mermaid&logoColor=white)

<hr>

A web framework for static sites with articles. It converts Markdown to HTML and builds the site with Astro. The same converter works as the tool `and5-md`, without a site. The site gives the texts, the addresses and the pages. The kit has three packages: `@and5/md` ([on npm](https://www.npmjs.com/package/@and5/md)), `@and5/ui` and `@and5/astro`.

**Status: working.** v0.3.1: 94 tests and 18 browser tests OK (see [Test results](#test-results-2026-12-25-v031)). A site with a strict `Content-Security-Policy` on the hosting is not tested yet. The search page is not written yet (see [Open items](#open-items)).

The project standard for all AND5 projects is a separate document: [AND5_Project_Standard.md](AND5_Project_Standard.md).

## Contents

1. [UI example](#ui-example)
2. [Features](#features)
3. [Commands](#commands)
4. [Decisions](#decisions)
5. [Tech stack](#tech-stack)
6. [Project layout](#project-layout)
7. [Front matter](#front-matter)
8. [Environment variables](#environment-variables)
9. [When a change is read](#when-a-change-is-read)
10. [Run mode](#run-mode)
11. [What is converted](#what-is-converted)
12. [Warnings](#warnings)
13. [Security of an article](#security-of-an-article)
14. [Design tokens](#design-tokens)
15. [Angular components](#angular-components)
16. [Use in a site](#use-in-a-site)
17. [Use from code](#use-from-code)
18. [Program structure](#program-structure)
19. [Exit codes](#exit-codes)
20. [Build](#build)
21. [Run](#run)
22. [Release](#release)
23. [Tests](#tests)
24. [Test results (2026-12-17)](#test-results-2026-12-17)
25. [Test results (2026-12-23)](#test-results-2026-12-23)
26. [Test results (2026-12-25, v0.3.1)](#test-results-2026-12-25-v031)
27. [Risks](#risks)
28. [Known limits](#known-limits)
29. [Open items](#open-items)
30. [License](#license)

## UI example

Start the example site with `.\AND5_start.ps1` and open the article `All Markdown elements`.

![UI example: article page of the demo site with code, a table and a diagram](UI_example.png)

- Top: the contents bar with the current chapter. The blue line shows how much of the article is read.
- Code: the colors are made at build time. The block has a title from ` ```ts title="greet.ts" `.
- Table: a wide table scrolls in its own box.
- Diagram: a `mermaid` block of the Markdown file, the browser draws it.

## Features

- One Markdown converter for the tool and for the site: the same article gives the same HTML.
- GitHub Markdown: tables, tasks, footnotes, alerts, anchors, also with Russian headings.
- Code colors at build time, Mermaid diagrams, front matter, table of contents.
- Dangerous HTML in an article is removed. Broken links and anchors give a warning with the line.
- Layouts with canonical address, Open Graph, JSON-LD, `sitemap.xml`, RSS and a Pagefind index.
- A page without an Angular component and without a diagram loads no JavaScript file.
- Light and dark theme from one file of CSS variables.
- Home page: menu, side panel, picture with links, shelves of articles, projects, contact block.

### Scope

| Included | Not included |
|---|---|
| Design tokens, light and dark theme | Texts and pages of the site |
| Angular components for islands and for FMS | PHP API, database |
| Markdown → HTML: for the site and as a tool | Admin area and article editor |
| Astro layouts, SEO, tags, sitemap, search index | Deployment to one.com, `.htaccess` |
| Example site for checks | Prompts Manager: it takes only `tokens.css` |

### Projects that use the kit

| Project | Packages |
|---|---|
| `F:\DEV_HOME\WEB_Projects\AND5_andrey_fi` | `@and5/astro`, `@and5/md` |
| `F:\DEV_HOME\WEB_Projects\AND5_FMS` | `@and5/ui`, `@and5/md` (preview of Markdown files) |
| Documentation of any project | Tool `and5-md` |

## Commands

### Scripts

All scripts are in `F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN`. Each script sets the [environment variables](#environment-variables) first.

| Command | Action |
|---|---|
| `.\AND5_aw.ps1` | List of the commands |
| `.\AND5_aw.ps1 <command> [args]` | Calls `AND5_<command>.ps1` and passes the arguments |
| `.\AND5_build.ps1` | `npm install` if `node_modules` is missing, then `npm run build`: the three packages into `out\` |
| `.\AND5_start.ps1` | `npm install` if `node_modules` is missing, then `npm run dev`: the example site |
| `.\AND5_check.ps1` | `npm run check`: all checks. CI runs the build and the tests, without the browser tests |
| `.\AND5_release.ps1` | `npm run release`: `.tgz` files into `out\releases\` |
| `. .\AND5_initenv.ps1` | Only the environment variables |

### npm scripts

| Command | Action |
|---|---|
| `npm run build:ui`, `build:md`, `build:astro` | Build one package |
| `npm run build:demo` | Build the example site into `out\site\` |
| `npm test` | Builds `@and5/md`, then all tests without a browser |
| `npm run test:e2e` | The built demo in Edge or Chrome |
| `npm run test:update` | Writes new `<name>.expected.html` files |
| `npm run types` | TypeScript types |
| `npm run format` | Formats the code (Prettier) |
| `npm run check:docs` | Relative links of the documents |
| `npm run check` | All checks in the correct order |

### Tool and5-md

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

## Decisions

### Main rules

1. One engine converts Markdown. The tool and the site give the same HTML. A test checks this.
2. A page is ready HTML. Only a page that needs JavaScript gets it.
3. All colors, fonts and distances are in one file, `tokens.css`.
4. The framework does not know the site: texts, addresses and names come from outside.
5. An error in an article is visible at build time, not to the reader.

### Decision table

| No. | Decision | Instead of | Reason |
|---|---|---|---|
| 1 | Astro processor `unified()` | Sätteri, the default processor of Astro 7 | Own remark and rehype plugins work in Astro and in the tool. This is the official setting `markdown.processor` |
| 2 | Own call of `unified` in the tool | `createMarkdownProcessor` from Astro | The Astro engine replaces local images with the internal mark `__ASTRO_IMAGE_`. Outside of Astro such an image is broken |
| 3 | Code colors are classes `and5-tk-...` | `style` attributes from Shiki | A strict `Content-Security-Policy` blocks `style` attributes. The themes change in one CSS file |
| 4 | HTML in an article is cleaned by default | Trust in the complete text | An AI agent will be able to write drafts (`F:\DEV_HOME\WEB_Projects\AND5_andrey_fi\AND5_MAIN\docs\TECH_STACK.md`) |
| 5 | Mermaid draws in the browser | SVG at build time | SVG at build time needs a browser on the PC. The library is loaded only on pages with a diagram |
| 6 | Plain CSS with variables | Tailwind CSS | The converter makes the HTML of an article: it has no Tailwind classes. No additional build |
| 7 | `@and5/ui`, `@and5/md` and `@and5/astro` are connected through `out\ui`, `out\md`, `out\astro` (junctions in `node_modules\@and5\`, made by `tools\link-out.mjs`) | The sources or `dist\` folders in `src` | The example site checks the real built packages. All build output is in `out\`, as in AWC (changed 2026-12-20) |
| 8 | The Angular plugin gets only files with `@angular/core` | All `.ts` files of the site | Otherwise it empties normal `.ts` files: the build fails with `is not exported` (found 2026-12-17) |
| 9 | Angular 22 in `peerDependencies` of the package `@and5/astro` | Only in the site | Without this npm selects Angular 20 for `@analogjs/astro-angular` |
| 10 | Exact versions of packages | Ranges with `^` | Astro and `@analogjs/astro-angular` are updated independently. An update is a separate step with `npm run check` |

> [!NOTE]
> Decision 6 (plain CSS, no Tailwind CSS) is only for the framework. A site can add Tailwind for its own pages.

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

Badges: [markdown-badges](https://ileriayo.github.io/markdown-badges/).

## Project layout

```text
AND5_Angular_Web_Kit\                      git root = AND5_ROOT
├── README.md                              short description
├── LICENSE                                MIT License
├── CLAUDE.md                              rules for Claude sessions
├── .gitignore, .gitattributes
├── .github\workflows\ci.yml               CI: build and tests
└── AND5_MAIN\                             the stage (like AWC stage)
    ├── README.md                          only links to the two descriptions
    ├── AND5_aw.ps1                        one entry: AND5_aw.ps1 start|build|check|release (like AWC aw)
    ├── AND5_initenv.ps1, AND5_build.ps1, AND5_start.ps1, AND5_check.ps1, AND5_release.ps1
    ├── package.json                       the one package.json: workspaces, scripts, versions
    ├── node_modules\                      the one node_modules (not in Git)
    ├── angular.json                       build of the library ui
    ├── docs\                              README_FULL.md (this file), UI_example.png, AND5_Project_Standard.md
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

Scripts (all in `AND5_MAIN\`, all start with `AND5_`): `AND5_aw.ps1`, `AND5_initenv.ps1`, `AND5_build.ps1`, `AND5_start.ps1`, `AND5_check.ps1`, `AND5_release.ps1`. The project standard is in [AND5_Project_Standard.md](AND5_Project_Standard.md).

### Packages

| Package | Contents | Depends on |
|---|---|---|
| `@and5/ui` | `tokens.css`, Angular components | Angular (`peerDependencies`) |
| `@and5/md` | remark and rehype plugins, HTML page, tool, `article.css` | unified, Shiki, Mermaid |
| `@and5/astro` | `defineAnd5Site`, article schema, layouts, home page with `and5-home.css`, SEO, Pagefind | `@and5/md`, Astro, Angular |
| `and5-demo` | Example site | all three |

Rules:

- A package depends only on packages that are above it in the table. `@and5/ui` and `@and5/md` do not know each other.
- `@and5/md` does not depend on Angular or on Astro. So the tool works in any project.
- There is one source of `tokens.css`: `src\AND5_Kit\ui\styles\tokens.css`. The build of `@and5/md` puts a copy into its package.

### Names in AWC and AND5

The layout is like the AWC (Active Workspace Client) `stage` folder: `AND5_MAIN` is the stage.

| AWC | AND5 |
|---|---|
| `stage\` | `AND5_MAIN\` |
| `stage\src\` (modules) | `AND5_MAIN\src\` (`AND5_Kit\`: `md`, `astro`, `ui`, `demo`) |
| `src\solution\kit.json` | `AND5_MAIN\src\solution\kit.json` |
| `src\image\` | `AND5_MAIN\src\image\` |
| `stage\out\` (local build) | `AND5_MAIN\out\` (`site`, `ui`, `md`, `astro`, `releases`) |
| `stage\package.json`, `stage\node_modules\` | `AND5_MAIN\package.json`, `AND5_MAIN\node_modules\` (one for all modules) |
| `initEnv` | `AND5_MAIN\AND5_initenv.ps1` |
| `aw` | `AND5_MAIN\AND5_aw.ps1` |
| `awbuild` | `AND5_MAIN\AND5_build.ps1` |
| `aw start` | `AND5_MAIN\AND5_start.ps1` |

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

## Environment variables

`AND5_initenv.ps1` sets the first seven variables. `AND5_BROWSER` is set by the user.

| Variable | Value |
|---|---|
| `AND5_PROJECT` | `AND5_Angular_Web_Kit` |
| `AND5_ROOT` | git root (the folder above `AND5_MAIN`) |
| `AND5_MAIN` | the `AND5_MAIN` folder |
| `AND5_SRC` | `AND5_MAIN\src` |
| `AND5_OUT` | `AND5_MAIN\out` |
| `AND5_LOCAL` | `AND5_MAIN\local` (not in Git) |
| `NODE_ENV` | `development`. `AND5_build.ps1`, `AND5_check.ps1` and `AND5_release.ps1` set `production` (in development mode Astro puts drafts into the site) |
| `AND5_BROWSER` | Optional: full path of the browser program for the browser tests. Default: Edge, then Chrome |

## When a change is read

| Change | What to do |
|---|---|
| Article or page of the example site | Nothing: the dev server shows it |
| `src\AND5_Kit\md\` | `npm run build:md` |
| `src\AND5_Kit\astro\` | `npm run build:astro` |
| `src\AND5_Kit\ui\` | `npm run build:ui` |
| `src\AND5_Kit\ui\styles\tokens.css` | `npm run build:ui` and `npm run build:md`: `@and5/md` has a copy |
| New version of `@and5/md` in a site | `npx astro build --force`: Astro keeps the ready HTML of the articles in `.astro\` |

The example site uses the built packages in `out\`, not the sources.

## Run mode

One run of `and5-md`:

1. Read the arguments. A mistake: usage text, exit 2.
2. Find the `.md` files. Hidden folders, `node_modules`, `dist`, `vendor` and the output folder are skipped. No input or no `.md` file: exit 2.
3. Convert each file in memory. A bad file gets the state `failed`, the others go on. A page with `draft: true` gets the state `draft`.
4. Check the links and the images of all pages. Collect the files to copy.
5. With `--check`: write nothing. Else write the pages, the CSS, the fonts, `mermaid.min.js` (only if a page has a diagram) and the copied files.
6. Print one line per page (`OK`, `DRAFT`, `FAIL`), the warnings (`WARN`) and the totals.
7. End with the [exit code](#exit-codes).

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

### Order of the plugins

The order of the plugins is important:

| Step | Plugin | Why here |
|---|---|---|
| 1 | `remarkAlerts`, `remarkCodeTitle` | They need Markdown, not HTML |
| 2 | `rehypeHtml` | Cleans the HTML of the author before the framework adds its own markup |
| 3 | `rehypeHeadings` | Sees all `id` values of the author and does not repeat them |
| 4 | `rehypeCode`, `rehypeTables` | Add markup that the cleaning would remove |
| 5 | `rehypeLinks` | All `id` values exist already: the anchors can be checked |
| 6 | `rehypeStatistics` | Counts the words of the ready text |

### Form of the links

There is only one difference between the site and the tool, the form of the links:

| Mode | `other.md#part` | Where |
|---|---|---|
| `file` | `other.html#part` | Tool: the files are side by side |
| `folder` | `../other/#part` | Astro: each page is a folder |

The plugins give their result through `file.data.and5`. Astro gives the page the numbers from `remarkPluginFrontmatter.and5`: words, reading minutes, and whether there is a diagram.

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

## Security of an article

| Threat | Measure |
|---|---|
| A script in the text of an article | `rehypeHtml`: a list of allowed tags and attributes (GitHub rules). 15 attacks in the tests |
| `</script>` in a title breaks JSON-LD | `serializeJsonLd` escapes `<` |
| A script in the text of a diagram | Mermaid works with `securityLevel: strict` (default value) |
| A draft on the site | `selectArticles` in all selections. A test looks for the draft and its tag in the complete build |
| Typing error `draft: "yes"` | The tool handles the page as a draft. On the site the build stops |
| A file from outside gets into the result | The tool copies only files inside the input folder |

> [!WARNING]
> `.mdx` files are not cleaned: they are code. Do not accept `.mdx` from an AI agent without reading it.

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

### Design rules

- One level of tokens: the variables `--and5-...` are named by purpose, not by color.
- The light and the dark value stand side by side: `light-dark(...)`. A second color table is not necessary.
- Classes have the prefix `and5-`, as in Prompts Manager. New names have the prefix `and5-` or `AND5_` (owner decision, 2026-12-23).
- Articles use Inter and Fragment Mono from the site itself, the other pages use system fonts. No requests to servers of other companies.
- `article.css` and `article-head.css` set the look of an article. `@and5/md` also makes the HTML around the text (`renderArticleHead`, `renderToc`, `renderArticleEnd`). So an article looks the same on the site and in the files of the tool.
- The styles of the Angular components are in the components and take values only from the tokens.

> [!NOTE]
> `light-dark()` works in browsers from 2024 on. In older browsers the colors are not applied, the text stays readable.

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

## Use in a site

1. Install the three `.tgz` files, Angular and Astro. The complete list of packages is in [Dependencies of a site](#dependencies-of-a-site).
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
| `AND5_HomeLayout.astro` | `@and5/astro/layouts/AND5_HomeLayout.astro` | Home page, see [Home page](#home-page) |
| `selectArticles`, `listTags`, `getTagSlug` | `@and5/astro/articles` | Articles without drafts, tag pages |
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

### Dependencies of a site

| Package | Version |
|---|---|
| `@and5/md`, `@and5/ui`, `@and5/astro` | Files `and5-...-0.3.1.tgz`, all three |
| `astro` | 7.5.2 |
| `@angular/animations`, `common`, `compiler`, `compiler-cli`, `core`, `language-service`, `platform-browser`, `platform-server` | 22.3.3 |
| `@angular/build` | 22.3.2 |
| `rxjs`, `tslib`, `typescript` | 7.8.2, 2.9.1, 6.0.3 |
| `@astrojs/rss` | 4.0.20, only for RSS |

### What defineAnd5Site sets

`defineAnd5Site` gives a complete Astro configuration:

| Part | Setting |
|---|---|
| Pages | Static, each page is a folder, the address ends with `/` |
| Markdown | The processor `createArticleProcessor`, `syntaxHighlight: false` |
| MDX | `@astrojs/mdx`, the same plugins |
| Islands | `@analogjs/astro-angular` with the filter from decision 8 in the [decision table](#decision-table) |
| Sitemap | `@astrojs/sitemap` |
| Search | `pagefindIndex()` after the build. Only articles go into the index |

An article is a folder:

```text
src\content\blog\<slug>\index.md      the article. index.mdx if a component is necessary
src\content\blog\<slug>\*.png         images of the article
out\site\blog\<slug>\index.html       the result (demo; your site: its own output folder)
```

| Script on the page | When |
|---|---|
| Theme before the first drawing, theme button | Always, inside the HTML |
| Contents bar, button "Copy" | Only an article, inside the HTML |
| Menu, side panel, shelves, contact block | Only the home page, inside the HTML |
| Mermaid | Only an article with a diagram |
| Angular | Only a page with an island |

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

## Program structure

Colors: blue = entry or main part, yellow = decision, green = normal work or result, red = error, grey = files and resources.

### Packages of the kit

Source: the `package.json` files in `src\AND5_Kit\`.

```mermaid
flowchart TD
    SITE["Site: andrey.fi or demo"]:::main
    CLI["Tool and5-md"]:::main
    AST["@and5/astro<br/>configuration, layouts, SEO"]:::work
    MD["@and5/md<br/>Markdown to HTML"]:::work
    UI["@and5/ui<br/>Angular components"]:::work
    TOK["tokens.css"]:::res

    SITE --> AST
    SITE -->|"islands"| UI
    AST --> MD
    CLI --> MD
    UI --> TOK
    MD -->|"copy at build time"| TOK

    classDef main fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef work fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef res fill:#F3F4F6,stroke:#6B7280,color:#111827
```

### Modules

Source: `src\AND5_Kit\md\src\`.

```mermaid
flowchart TD
    ARGS["Command line"]:::res --> CLI
    SITE["@and5/astro<br/>createArticleProcessor"]:::main --> PLUG
    PAGEB["Page in the browser<br/>AND5 FMS"]:::main --> BR

    subgraph MD["@and5/md"]
        CLI["cli.ts<br/>run, readArguments"]:::main
        CONV["convert.ts<br/>convertPath"]:::work
        BR["browser.ts<br/>exports for the browser"]:::work
        REND["render.ts<br/>renderMarkdown"]:::work
        FM["frontMatter.ts<br/>parseFrontMatter"]:::work
        PLUG["plugins.ts<br/>createMdPlugins"]:::work
        PLUGS["plugins folder<br/>remarkAlerts, remarkCodeTitle, rehypeHtml,<br/>rehypeHeadings, rehypeCode, rehypeTables,<br/>rehypeLinks, rehypeStatistics"]:::work
        REP["report.ts<br/>getReport, addWarning"]:::work
        PG["page.ts<br/>renderPage, renderToc"]:::work
        LAB["labels.ts<br/>getLabels"]:::res
    end

    CLI --> CONV
    CONV --> REND
    CONV --> PG
    BR --> REND
    BR --> PG
    REND --> FM
    REND --> PLUG
    REND --> REP
    PLUG --> PLUGS
    PLUGS --> REP
    PG --> LAB
    CONV --> OUT["Output folder<br/>.html, CSS, fonts, images"]:::res

    classDef main fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef work fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef res fill:#F3F4F6,stroke:#6B7280,color:#111827
```

### Runtime flow

Source: `cli.ts`, `convert.ts`. One run of the tool for a folder.

```mermaid
sequenceDiagram
    actor U as User
    participant C as cli.ts
    participant V as convertPath
    participant R as renderMarkdown
    participant D as Output folder

    U->>C: and5-md docs html --toc
    alt wrong arguments
        C-->>U: usage text, exit 2
    else arguments correct
        C->>V: input, output, options
        V->>V: findMarkdownFiles
        loop every .md file
            V->>R: text of the file, links = file
            alt front matter is not valid YAML
                R-->>V: Error, state failed
            else
                R-->>V: MdResult with warnings
            end
        end
        V->>V: checkFiles: links, anchors, images
        opt without --check
            V->>D: writePages: .html, CSS, fonts, mermaid.min.js
            V->>D: copy images and linked files
        end
        V-->>C: ConvertResult
        C-->>U: OK, DRAFT, FAIL, WARN lines, totals, exit 0 or 1
    end
```

### One Markdown engine

The tool and the site use the same list of plugins. The test `tests\parity.test.ts` checks it.

```mermaid
sequenceDiagram
    box rgb(219, 234, 254) Site
        participant A as Astro, unified
    end
    box rgb(220, 252, 231) @and5/md
        participant P as createMdPlugins
        participant R as renderMarkdown
    end
    box rgb(243, 232, 255) Tool
        participant C as and5-md
    end

    A->>P: list of plugins, links = folder
    P-->>A: remark and rehype
    note over A: HTML of the article, then the Astro layout
    C->>R: text of the .md file
    R->>P: the same list, links = file
    P-->>R: remark and rehype
    R-->>C: HTML, warnings
    note over C: renderPage, check of links, writing of files
```

### From Markdown to HTML

Source: `render.ts`, `plugins.ts`.

```mermaid
flowchart TD
    S["File .md"]:::res --> F["parseFrontMatter<br/>front matter"]:::work
    F --> P["remark-parse, remark-gfm<br/>Markdown tree"]:::work
    P --> A["remarkAlerts<br/>remarkCodeTitle"]:::work
    A --> Q{"html option"}:::dec
    Q -->|"safe"| H["rehypeHtml<br/>parses and cleans HTML"]:::work
    Q -->|"trusted"| HT["rehypeHtml<br/>only parses HTML"]:::err
    H --> I["rehypeHeadings<br/>rehypeCode<br/>rehypeTables"]:::work
    HT --> I
    I --> L["rehypeLinks<br/>links, images, anchors"]:::work
    L --> ST["rehypeStatistics<br/>words, reading minutes"]:::work
    ST --> R["HTML of the article"]:::main
    R --> T["Tool: renderPage<br/>file .html"]:::main
    R --> W["Astro: ArticleLayout<br/>folder with index.html"]:::main

    classDef main fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef dec fill:#FEF3C7,stroke:#D97706,color:#422006
    classDef work fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef err fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    classDef res fill:#F3F4F6,stroke:#6B7280,color:#111827
```

### Data model

Source: `types.ts`, `convert.ts`.

```mermaid
classDiagram
    class MdOptions {
        html HtmlMode
        links LinkMode
        lang string
    }
    class ConvertOptions {
        isFragment boolean
        hasToc boolean
        siteHref string
        siteName string
        withDrafts boolean
        isDryRun boolean
    }
    class ConvertResult {
        items ConvertItem[]
        copiedFiles string[]
    }
    class ConvertItem {
        status ok, draft, failed
        input string
        output string
        warnings MdWarning[]
        error string
    }
    class MdReport {
        headings MdHeading[]
        images MdLink[]
        links MdLink[]
        ids string[]
        hasMermaid boolean
        words number
        readingMinutes number
        warnings MdWarning[]
    }
    class MdResult {
        html string
        title string
        frontMatter FrontMatter
    }
    class FrontMatter {
        title string
        description string
        date string
        updated string
        tags string[]
        lang string
        draft boolean
        section string
        sectionTitle string
        author string
        authorRole string
        authorInitials string
        data Record
    }
    class MdHeading {
        depth number
        slug string
        text string
    }
    class MdLink {
        path string
        anchor string
        line number
    }
    class MdWarning {
        rule MdWarningRule
        message string
        line number
    }
    class HtmlMode {
        <<enumeration>>
        safe
        trusted
    }
    class LinkMode {
        <<enumeration>>
        file
        folder
        keep
    }
    class MdWarningRule {
        <<enumeration>>
        front-matter
        html-removed
        unknown-language
        image-alt
        missing-anchor
        missing-file
        file-not-copied
    }

    MdOptions <|-- ConvertOptions
    MdReport <|-- MdResult
    MdOptions --> HtmlMode
    MdOptions --> LinkMode
    ConvertResult "1" *-- "0..*" ConvertItem
    ConvertItem "1" *-- "0..*" MdWarning
    MdResult "1" *-- "1" FrontMatter
    MdReport "1" *-- "0..*" MdHeading
    MdReport "1" *-- "0..*" MdLink
    MdReport "1" *-- "0..*" MdWarning
    MdWarning --> MdWarningRule

    style ConvertResult fill:#DBEAFE,stroke:#2563EB,color:#172554,stroke-width:2px
    style MdResult fill:#DBEAFE,stroke:#2563EB,color:#172554,stroke-width:2px
    style MdOptions fill:#FEF3C7,stroke:#D97706,color:#422006,stroke-width:2px
    style ConvertOptions fill:#FEF3C7,stroke:#D97706,color:#422006,stroke-width:2px
    style HtmlMode fill:#F3F4F6,stroke:#6B7280,color:#111827,stroke-width:2px
    style LinkMode fill:#F3F4F6,stroke:#6B7280,color:#111827,stroke-width:2px
    style MdWarningRule fill:#F3F4F6,stroke:#6B7280,color:#111827,stroke-width:2px
```

- `line` = `0`: the line is not known.
- `error` = empty text: the page is converted.
- `data` of `FrontMatter` has all fields, also unknown ones.

### Front matter model

Source: `src\AND5_Kit\astro\src\schema.ts`. The rules are for a site. In the tool all fields are optional.

```mermaid
erDiagram
    ARTICLE ||--|{ TAG : "has"
    ARTICLE }o--o| SECTION : "is in"
    ARTICLE }o--o| AUTHOR : "written by"

    ARTICLE {
        string slug PK "name of the article folder"
        string title "required, 1 to 110 characters"
        string description "required, 1 to 300 characters"
        date date "required"
        date updated "optional"
        string lang "required: en, ru, fi"
        boolean draft "default false"
    }
    TAG {
        string name "at least one tag"
    }
    SECTION {
        string section "optional"
        string section_title "optional, text of the section"
    }
    AUTHOR {
        string author "optional, else the author of the site"
        string author_role "optional"
        string author_initials "optional, 1 to 3 characters"
    }
```

### Link check

Source: `checkFiles` and `checkPageLink` in `convert.ts`. The tool does this for each local link and image.

```mermaid
flowchart TD
    L["Local link or image of a page"]:::main --> A{"Target is a page<br/>of this run?"}:::dec
    A -->|"yes"| B{"Page converted?"}:::dec
    B -->|"no: draft or failed"| W1["missing-file"]:::err
    B -->|"yes"| C{"Anchor exists<br/>or no anchor?"}:::dec
    C -->|"no"| W2["missing-anchor"]:::err
    C -->|"yes"| OK["Link works"]:::work
    A -->|"no"| D{"File exists?"}:::dec
    D -->|"no"| W1
    D -->|"yes"| E{"File in the input folder<br/>and not .md or .mdx?"}:::dec
    E -->|"no"| W3["file-not-copied"]:::err
    E -->|"yes"| CP["File is copied"]:::work

    classDef main fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef dec fill:#FEF3C7,stroke:#D97706,color:#422006
    classDef work fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef err fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
```

### Build of a site

Source: `src\AND5_Kit\astro\src\`.

```mermaid
flowchart TD
    M["index.md, index.mdx<br/>src/content/blog"]:::res --> Z{"ArticleSchema:<br/>fields correct?"}:::dec
    Z -->|"no"| X["The build stops"]:::err
    Z -->|"yes"| D{"draft: true?"}:::dec
    D -->|"yes"| K["selectArticles<br/>not published"]:::res
    D -->|"no"| P["createMdPlugins<br/>plugins of @and5/md"]:::work
    P --> L["ArticleLayout<br/>title, contents, JSON-LD"]:::work
    C["Angular component<br/>of @and5/ui, only in .mdx"]:::res --> L
    L --> H["Site folder: static HTML"]:::main
    H --> S["sitemap-index.xml"]:::work
    H --> F["pagefindIndex<br/>search index"]:::work

    classDef main fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef dec fill:#FEF3C7,stroke:#D97706,color:#422006
    classDef work fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef err fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    classDef res fill:#F3F4F6,stroke:#6B7280,color:#111827
```

### States of the contact form

Source: `src\AND5_Kit\ui\src\lib\contact-form\contact-form.ts`.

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

### Run mode and exit codes

Source: `cli.ts`.

```mermaid
stateDiagram-v2
    [*] --> ReadArguments
    ReadArguments --> Exit0 : help or version
    ReadArguments --> Exit2 : wrong arguments
    ReadArguments --> FindFiles : arguments correct
    FindFiles --> Exit2 : input not found, no .md file
    FindFiles --> Convert
    Convert --> CheckLinks : all files read
    CheckLinks --> Print : with --check
    CheckLinks --> Write : without --check
    Write --> Exit2 : cannot write
    Write --> Print
    Print --> Exit1 : a page failed, or warnings with --strict
    Print --> Exit0 : else
    Exit0 --> [*]
    Exit1 --> [*]
    Exit2 --> [*]

    classDef main fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef work fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef err fill:#FEE2E2,stroke:#DC2626,color:#7F1D1D
    class ReadArguments main
    class FindFiles,Convert,CheckLinks,Write,Print,Exit0 work
    class Exit1,Exit2 err
```

## Exit codes

| Program | Code | Meaning |
|---|---|---|
| `and5-md` | `0` | All pages converted, or help or version shown |
| `and5-md` | `1` | At least one page failed, or a warning with `--strict`. The other pages are written |
| `and5-md` | `2` | Wrong arguments, input not found, no `.md` file, or the output cannot be written |
| `AND5_aw.ps1` | `0` | List of the commands shown |
| `AND5_aw.ps1` | `2` | Unknown command |
| `AND5_aw.ps1`, `AND5_build.ps1`, `AND5_start.ps1`, `AND5_check.ps1`, `AND5_release.ps1` | code of `npm` | `0` OK, other: failure |

## Build

Needs Node.js 24.15 or newer. The browser tests also need Edge or Chrome.

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
.\AND5_build.ps1        # npm install (if needed) and npm run build
npm run build:demo      # the example site
.\AND5_check.ps1        # all checks. Mandatory before a commit and before a release
```

Result: the packages in `out\md\`, `out\ui\`, `out\astro\`, the example site in `out\site\`.

## Run

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
.\AND5_start.ps1                                              # example site: http://localhost:4321/
node out\md\cli.js F:\Temp\docs F:\Temp\html --toc            # the built tool: convert a folder
node out\md\cli.js F:\Temp\docs --check --strict              # only check, exit 1 also for warnings
npx @and5/md F:\Temp\docs F:\Temp\html                        # the tool from npm, without this repository
```

`F:\Temp\...` are example folders.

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

## Tests

| Test file | What it proves |
|---|---|
| `src\AND5_Kit\md\tests\convert.fixtures.test.ts` | 12 Markdown files give exactly the saved HTML |
| `src\AND5_Kit\md\tests\render.test.ts` | Front matter, 15 attacks with HTML, warnings, links, page |
| `src\AND5_Kit\md\tests\cli.test.ts` | The built tool: files, exit codes, drafts, broken links |
| `src\AND5_Kit\astro\src\astro.test.ts` | Article fields, drafts, tags, JSON-LD |
| `tests\parity.test.ts` | The tool and Astro give the same HTML |
| `src\AND5_Kit\demo\tests\e2e\demo.test.ts` | Home page, article page, diagram, theme, form, width of a phone, no draft in the build |

A new Markdown case:

1. Write `src\AND5_Kit\md\tests\fixtures\<name>.md`.
2. `npm run test:update` writes `<name>.expected.html`.
3. Read the new HTML. The test only protects what you checked here.

### What each level finds

| Level | What it finds |
|---|---|
| Saved results `<name>.md` → `<name>.expected.html` | Each change of the HTML, also after an update of libraries |
| Behavior | Field errors, attacks, line numbers, links |
| Tool | A real run of `out\md\cli.js`: files, exit codes |
| Parity | The tool and Astro give different results |
| Browser | An island does not start, a diagram is not drawn, a page is wider than a phone, an error in the console |

`npm run check` runs everything. It is mandatory before a release.

The tests are in the module: `src\AND5_Kit\<module>\tests\`. Browser tests: `src\AND5_Kit\demo\tests\e2e\`. Only the parity test (several modules) is in `AND5_MAIN\tests\`.

## Test results (2026-12-17)

| Test | Expected | Result |
|---|---|---|
| `and5-md` with 26 real documents | No warning | OK |
| Tokens, styles, light and dark theme in Edge | Correct colors | OK |
| Components `button`, `contact-form` in Edge, with a replacement for the server | States as in the diagram | OK |
| Installation from `.tgz` in an empty project | The packages work | OK |

## Test results (2026-12-23)

| Test | Expected | Result |
|---|---|---|
| Tests without a browser | 94 OK | OK |
| Browser tests | 18 OK | OK |

## Test results (2026-12-25, v0.3.1)

| Test | Expected | Result |
|---|---|---|
| `npx vitest run` | 94 OK | OK |
| `npm run test:e2e` | 18 OK | OK |
| `npm run build:demo` | 13 pages | OK |
| `npm audit --omit=dev -w @and5/md` | 0 vulnerabilities | OK |
| `and5-md-0.3.1.tgz` in an empty project: Node.js, TypeScript (`nodenext` and `bundler`), `npx and5-md` | HTML, no type errors, exit codes `0` and `1` | OK |
| `@and5/md/browser` in Chrome with a strict `Content-Security-Policy` | Article drawn, script removed, no error in the console | OK |
| Installed package: page of the tool with a diagram, opened from the disk in Chrome | Diagram and fonts work | OK |
| Complete site with a strict `Content-Security-Policy` on one.com | No blocked script | Not tested (the inline scripts need hashes first) |

### Page size

Measured in the demo (gzip, before v0.3.1):

| Page | HTML | JavaScript files |
|---|---|---|
| List | 1.9 to 2.3 KB | 0 |
| Home page | 4.8 KB | 0 |
| Article without a component and without a diagram | 4.2 KB | 0 |
| Page with the Angular form | 5.1 to 5.9 KB | 57 KB |
| Article with a Mermaid flowchart | 4.6 KB | 187 KB in total |

An article also loads its fonts: 71 to 149 KB, one time for the site.

## Risks

| Risk | Measure |
|---|---|
| `@analogjs/astro-angular` is a community package | Exact version. An island is an optional part: the site builds without it |
| Astro removes the processor `unified()` | The plugins do not depend on Astro. The fallback is an own content loader that calls `renderMarkdown` |
| Strict `Content-Security-Policy` and inline scripts | Hashes. Check before the first deployment |
| Mermaid is large: 116 KB and more | Only on pages with a diagram. The fallback is SVG at build time |
| `@angular/animations` is deprecated | Only the integration needs it. The code does not use it |

## Known limits

- Mermaid draws in the browser. Without JavaScript the reader sees the text of the diagram.
- The background of a diagram is white in the dark theme too.
- `Content-Security-Policy`: the article has no `style` attributes, but the pages have inline scripts and styles of Astro and Angular. They need hashes. Not tested.
- Images in HTML form (`<img src="a.png">`) are not optimized by Astro. Use `![text](a.png)`.
- The tool does not delete old files in the output folder.

## Open items

- [x] `@and5/md`, tool, tests
- [x] Tokens, `button`, `contact-form`, example site
- [x] Release as `.tgz`, check in an empty project
- [x] License: MIT (2026-12-17)
- [x] First site with the packages: `F:\DEV_HOME\WEB_Projects\AND5_andrey_fi`
- [x] `@and5/md` on npm (2026-12-25)
- [ ] Search page: a component on top of the Pagefind index
- [ ] Check of the `Content-Security-Policy` on one.com
- [ ] Components `field`, `dialog`, `message`, `table`: when a site or FMS needs them
- [ ] List of comments: after the decision in `TECH_STACK.md` of `andrey.fi`
- [ ] Decide: diagrams in the browser or SVG at build time. Recommendation: in the browser while there are few diagrams
- [ ] Decide: languages of a site, folder `blog\ru\<slug>\` or not. The kit works with both variants

## License

MIT License. Copyright (c) 2026 Andrey Naralchuk. See [LICENSE](../../LICENSE). Use, change and distribution are allowed, the copyright notice and the license text must stay.

Libraries of other authors (npm) keep their own licenses. The fonts Inter and Fragment Mono in `src\AND5_Kit\md\styles\fonts\` have the SIL Open Font License 1.1, the texts are next to them.
