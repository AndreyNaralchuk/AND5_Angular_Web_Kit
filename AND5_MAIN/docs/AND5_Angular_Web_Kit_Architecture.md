# AND5 Angular Web Kit: architecture v1

> **Status:** the base is implemented (v0.3.0), the component plan is ahead
> **Date:** 2026-12-20 (layout: AWC stage style)
> **Scope of v1:** design, Markdown → HTML, build of a static site. The first site is `andrey.fi`.
> **Based on:**
> - `F:\DEV_HOME\WEB_Projects\AND5_andrey_fi\TECH_STACK.md` - selected technologies, sections 4.4, 5.1 and 5.2
> - `F:\DEV_HOME\AI_Projects\CodeStyles\PHP_TypeScript\PHP_TypeScript_code_style_RU.md` - code style
>
> How to use it: [README.md](../README.md).

---

## Contents

0. [In short](#0-in-short)
1. [Task and limits](#1-task-and-limits)
2. [Layers and packages](#2-layers-and-packages)
3. [Decisions](#3-decisions)
4. [One Markdown engine](#4-one-markdown-engine)
5. [Security of an article](#5-security-of-an-article)
6. [Design](#6-design)
7. [Site build](#7-site-build)
8. [Tests](#8-tests)
9. [Risks](#9-risks)
10. [Plan](#10-plan)
11. [Open questions](#11-open-questions)

---

## 0. In short

**What it is.** A repository with three npm packages and an example site. The packages give the design, the conversion of Markdown to HTML and the build of a site with Astro. The tool `and5-md` works separately.

**Five main rules:**
1. One engine converts Markdown. The tool and the site give the same HTML. A test checks this.
2. A page is ready HTML. Only a page that needs JavaScript gets it.
3. All colors, fonts and distances are in one file, `tokens.css`.
4. The framework does not know the site: texts, addresses and names come from outside.
5. An error in an article is visible at build time, not to the reader.

```mermaid
flowchart LR
    MD["Article index.md"]:::data --> ENG["@and5/md"]:::dev
    ENG --> CLI["Tool and5-md"]:::dev --> FILE["Files .html<br/>to read from the disk"]:::pub
    ENG --> AST["@and5/astro"]:::dev --> DIST["Site folder<br/>for one.com"]:::pub
    UI["@and5/ui<br/>Angular components"]:::dev --> AST
    TOK["tokens.css"]:::data --> UI
    TOK --> ENG

    classDef dev fill:#DBEAFE,stroke:#2563EB,color:#172554
    classDef pub fill:#DCFCE7,stroke:#16A34A,color:#14532D
    classDef data fill:#F3E8FF,stroke:#9333EA,color:#3B0764
```

---

## 1. Task and limits

| Included | Not included |
|---|---|
| Design tokens, light and dark theme | Texts and pages of the site |
| Angular components for islands and for FMS | PHP API, database |
| Markdown → HTML: for the site and as a tool | Admin area and article editor |
| Astro layouts, SEO, tags, sitemap, search index | Deployment to one.com, `.htaccess` |
| Example site for checks | Prompts Manager: it takes only `tokens.css` |

Who uses it:

| Project | Packages |
|---|---|
| `andrey.fi` | `@and5/astro`, `@and5/md`, `@and5/ui` |
| FMS, if its page is made with Angular | `@and5/ui` |
| Documentation of any project | Tool `and5-md` |

---

## 2. Layers and packages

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

---

## 3. Decisions

| No. | Decision | Instead of | Reason |
|---|---|---|---|
| 1 | Astro processor `unified()` | Sätteri, the default processor of Astro 7 | Own remark and rehype plugins work in Astro and in the tool. This is the official setting `markdown.processor` |
| 2 | Own call of `unified` in the tool | `createMarkdownProcessor` from Astro | The Astro engine replaces local images with the internal mark `__ASTRO_IMAGE_`. Outside of Astro such an image is broken |
| 3 | Code colors are classes `and5-tk-...` | `style` attributes from Shiki | A strict `Content-Security-Policy` blocks `style` attributes. The themes change in one CSS file |
| 4 | HTML in an article is cleaned by default | Trust in the complete text | An AI agent will be able to write drafts (`TECH_STACK.md`, section 8) |
| 5 | Mermaid draws in the browser | SVG at build time | SVG at build time needs a browser on the PC. The library is loaded only on pages with a diagram |
| 6 | Plain CSS with variables | Tailwind CSS | The converter makes the HTML of an article: it has no Tailwind classes. No additional build |
| 7 | `@and5/ui`, `@and5/md` and `@and5/astro` are connected through `out\ui`, `out\md`, `out\astro` (junctions in `node_modules\@and5\`, made by `tools\link-out.mjs`) | The sources or `dist\` folders in `src` | The example site checks the real built packages. All build output is in `out\`, as in AWC (changed 2026-12-20) |
| 8 | The Angular plugin gets only files with `@angular/core` | All `.ts` files of the site | Otherwise it empties normal `.ts` files: the build fails with `is not exported` (found 2026-12-17) |
| 9 | Angular 22 in `peerDependencies` of the package `@and5/astro` | Only in the site | Without this npm selects Angular 20 for `@analogjs/astro-angular` |
| 10 | Exact versions of packages | Ranges with `^` | Astro and `@analogjs/astro-angular` are updated independently. An update is a separate step with `npm run check` |

> [!NOTE]
> Decision 6 answers question 3 of `TECH_STACK.md` (Tailwind CSS or plain CSS) only for the framework. A site can add Tailwind for its own pages.

---

## 4. One Markdown engine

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

The order of the plugins is important:

| Step | Plugin | Why here |
|---|---|---|
| 1 | `remarkAlerts`, `remarkCodeTitle` | They need Markdown, not HTML |
| 2 | `rehypeHtml` | Cleans the HTML of the author before the framework adds its own markup |
| 3 | `rehypeHeadings` | Sees all `id` values of the author and does not repeat them |
| 4 | `rehypeCode`, `rehypeTables` | Add markup that the cleaning would remove |
| 5 | `rehypeLinks` | All `id` values exist already: the anchors can be checked |
| 6 | `rehypeStatistics` | Counts the words of the ready text |

There is only one difference between the site and the tool, the form of the links:

| Mode | `other.md#part` | Where |
|---|---|---|
| `file` | `other.html#part` | Tool: the files are side by side |
| `folder` | `../other/#part` | Astro: each page is a folder |

The plugins give their result through `file.data.and5`. Astro gives the page the numbers from `remarkPluginFrontmatter.and5`: words, reading minutes, and whether there is a diagram.

---

## 5. Security of an article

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

---

## 6. Design

- One level of tokens: the variables `--and5-...` are named by purpose, not by color.
- The light and the dark value stand side by side: `light-dark(...)`. A second color table is not necessary.
- Classes have the prefix `and5-`, as in Prompts Manager. New names have the prefix `and5-` or `AND5_` (owner decision, 2026-12-23).
- Articles use Inter and Fragment Mono from the site itself, the other pages use system fonts. No requests to servers of other companies.
- `article.css` and `article-head.css` set the look of an article. `@and5/md` also makes the HTML around the text (`renderArticleHead`, `renderToc`, `renderArticleEnd`). So an article looks the same on the site and in the files of the tool.
- The styles of the Angular components are in the components and take values only from the tokens.

> [!NOTE]
> `light-dark()` works in browsers from 2024 on. In older browsers the colors are not applied, the text stays readable.

---

## 7. Site build

`defineAnd5Site` gives a complete Astro configuration:

| Part | Setting |
|---|---|
| Pages | Static, each page is a folder, the address ends with `/` |
| Markdown | The processor from section 4, `syntaxHighlight: false` |
| MDX | `@astrojs/mdx`, the same plugins |
| Islands | `@analogjs/astro-angular` with the filter from decision 8 |
| Sitemap | `@astrojs/sitemap` |
| Search | `pagefindIndex()` after the build. Only articles go into the index |

An article is a folder, as decided in `TECH_STACK.md`, section 4.4:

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

---

## 8. Tests

| Level | What it finds |
|---|---|
| Saved results `<name>.md` → `<name>.expected.html` | Each change of the HTML, also after an update of libraries |
| Behavior | Field errors, attacks, line numbers, links |
| Tool | A real run of `out\md\cli.js`: files, exit codes |
| Parity | The tool and Astro give different results |
| Browser | An island does not start, a diagram is not drawn, a page is wider than a phone, an error in the console |

`npm run check` runs everything. It is mandatory before a release.

The tests are in the module: `src\AND5_Kit\<module>\tests\`. Browser tests: `src\AND5_Kit\demo\tests\e2e\`. Only the parity test (several modules) is in `AND5_MAIN\tests\`.

---

## 9. Risks

| Risk | Measure |
|---|---|
| `@analogjs/astro-angular` is a community package | Exact version. An island is an optional part: the site builds without it |
| Astro removes the processor `unified()` | The plugins do not depend on Astro. The fallback is an own content loader that calls `renderMarkdown` |
| Strict `Content-Security-Policy` and inline scripts | Hashes. Check before the first deployment |
| Mermaid is large: 116 KB and more | Only on pages with a diagram. The fallback is SVG at build time |
| `@angular/animations` is deprecated | Only the integration needs it. The code does not use it |

---

## 10. Plan

| Step | Work | State |
|---|---|---|
| 1 | Skeleton, `@and5/md`, tool, tests | Done |
| 2 | Tokens, `button`, `contact-form`, example site | Done |
| 3 | Release of `.tgz` v0.1.0, check in an empty project | Done |
| 4 | Skeleton of the site in the repository `AND5_andrey_fi` | Not started |
| 5 | Search page: a component on top of the Pagefind index | Not started |
| 6 | Check of the CSP on one.com | Not started |
| 7 | Components `field`, `dialog`, `message`, `table` | When the site or FMS needs them |
| 8 | List of comments | After decision 2 in `TECH_STACK.md`, section 9 |

---

## 11. Open questions

| No. | Question | Recommendation |
|---|---|---|
| 1 | License | Decided 2026-12-17: MIT, file `LICENSE` |
| 2 | Diagrams: in the browser or SVG at build time? | Keep them in the browser while there are few diagrams |
| 3 | Languages of the site: folder `blog\ru\<slug>\`? | Decision 1 in `TECH_STACK.md`, section 9. The framework works with both variants |
