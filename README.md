# AND5 Angular Web Kit

Full description: [docs/README_FULL.md](docs/README_FULL.md). Architecture: [AND5_Angular_Web_Kit_Architecture.md](AND5_Angular_Web_Kit_Architecture.md). All documents: [docs/INDEX.md](docs/INDEX.md).

![Astro](https://img.shields.io/badge/Astro-%23BC52EE.svg?style=for-the-badge&logo=astro&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-%233178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%235FA04E.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Markdown](https://img.shields.io/badge/Markdown-%23000000.svg?style=for-the-badge&logo=markdown&logoColor=white)
![Mermaid](https://img.shields.io/badge/Mermaid-%23FF3670.svg?style=for-the-badge&logo=mermaid&logoColor=white)

<hr>

A web framework for static sites with articles. It gives the design (tokens and Angular components), the conversion of Markdown to HTML and the build of the site with Astro. The first site is `andrey.fi`. The same Markdown converter is also a command line tool: `and5-md`.

**Status: v0.1.0, the base works, not connected to andrey.fi yet.** 82 tests and 14 browser tests OK (2026-12-17). Not tested: the hosting one.com, a strict `Content-Security-Policy`.

## Features

- One Markdown converter for the tool and for the site: the same article gives the same HTML.
- GitHub Markdown: tables, tasks, footnotes, alerts, anchors, also with Russian headings.
- Code colors at build time, Mermaid diagrams, front matter, table of contents.
- Dangerous HTML in an article is removed. Broken links and anchors give a warning with the line.
- Layouts with canonical address, Open Graph, JSON-LD, `sitemap.xml`, RSS and a Pagefind index.
- A page without an Angular component loads no JavaScript file.
- Light and dark theme from one file of CSS variables.

## Install

Needs Node.js 24.15 or newer.

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit
npm install
npm run build
```

## First run

Convert a folder with Markdown to HTML:

```powershell
node projects\md\dist\cli.js F:\DEV_HOME\WEB_Projects\andrey_fi\AND5_andrey_fi F:\Temp\html --toc
```

The output is one line for each page and `4 pages ok, 0 failed, ...`. Open `F:\Temp\html\README.html` in a browser: no server is necessary.

Open the example site:

```powershell
npm run dev
```

All options: [The tool and5-md](docs/README_FULL.md#tool). How a site uses the framework: [Use in a site](docs/README_FULL.md#use-in-a-site).

## Packages

| Package | Folder | Holds |
|---|---|---|
| `@and5/md` | `projects\md` | Markdown to HTML, the tool `and5-md`, styles of an article |
| `@and5/ui` | `projects\ui` | Design tokens, Angular components |
| `@and5/astro` | `projects\astro` | Astro configuration, layouts, article fields, SEO |
| `and5-demo` | `projects\demo` | Example site, not published |

## Checks

```powershell
npm test              # converter, tool, SEO: without a browser
npm run check         # everything: format, build, types, tests, demo, browser tests
```

## License

Copyright (c) 2026 Andrey Naralchuk. MIT License, see [LICENSE](LICENSE).
