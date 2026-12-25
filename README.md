# AND5 Angular Web Kit

Full description: [AND5_MAIN/docs/README_FULL.md](AND5_MAIN/docs/README_FULL.md).

![TypeScript](https://img.shields.io/badge/TypeScript-%233178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%235FA04E.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-%23BC52EE.svg?style=for-the-badge&logo=astro&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![PowerShell](https://img.shields.io/badge/PowerShell-%235391FE.svg?style=for-the-badge&logo=powershell&logoColor=white)
![Markdown](https://img.shields.io/badge/markdown-%23000000.svg?style=for-the-badge&logo=markdown&logoColor=white)
![Mermaid](https://img.shields.io/badge/Mermaid-%23FF3670.svg?style=for-the-badge&logo=mermaid&logoColor=white)

<hr>

A web framework for static sites with articles. It converts Markdown to HTML and builds the site with Astro. The same converter works as the tool `and5-md`, without a site. The site gives the texts, the addresses and the pages.

**Status: working.** v0.3.1: 94 tests and 18 browser tests OK (2026-12-25). A site with a strict `Content-Security-Policy` on the hosting is not tested yet. The search page is not written yet.

## Packages

| Package | Purpose | Where |
|---|---|---|
| `@and5/md` | Markdown to HTML, the tool `and5-md` | [npm](https://www.npmjs.com/package/@and5/md) |
| `@and5/ui` | Design tokens (CSS variables), Angular components | `.tgz` file |
| `@and5/astro` | Astro configuration, layouts, article fields, SEO | `.tgz` file |

The `.tgz` files are made by `AND5_release.ps1`, see [Release](AND5_MAIN/docs/README_FULL.md#release).

## UI example

Start the example site and open the article `All Markdown elements`.

![UI example: article page of the demo site with code, a table and a diagram](AND5_MAIN/docs/UI_example.png)

- Top: the contents bar with the current chapter. The blue line shows how much of the article is read.
- Code: the colors are made at build time.
- Diagram: a `mermaid` block of the Markdown file, the browser draws it.

## Quick start

Convert a folder with Markdown to HTML. This needs only Node.js 24.15 or newer:

```powershell
npx @and5/md F:\Temp\docs F:\Temp\html --toc
```

Build the kit and open the example site:

```powershell
cd F:\DEV_HOME\WEB_Projects\AND5_Angular_Web_Kit\AND5_MAIN
.\AND5_build.ps1    # npm install (if needed), then the three packages into out\
.\AND5_start.ps1    # example site: http://localhost:4321/
```

`F:\Temp\...` are example folders. To use the kit in your own site, see [Use in a site](AND5_MAIN/docs/README_FULL.md#use-in-a-site).

## Commands

Scripts, in the folder `AND5_MAIN`:

| Command | Action |
|---|---|
| `.\AND5_aw.ps1` | List of the commands |
| `.\AND5_aw.ps1 build` | Build the packages. The same as `.\AND5_build.ps1` |
| `.\AND5_aw.ps1 start` | Start the example site. The same as `.\AND5_start.ps1` |
| `.\AND5_aw.ps1 check` | All checks and tests. The same as `.\AND5_check.ps1` |
| `.\AND5_aw.ps1 release` | Pack the `.tgz` files into `out\releases\`. The same as `.\AND5_release.ps1` |

The tool:

| Command | Action |
|---|---|
| `and5-md <INPUT> <OUTPUT_FOLDER>` | Convert one `.md` file or a folder |
| `and5-md <INPUT> --check` | Only check links, images and fields. Write nothing |

`--toc` adds a table of contents. `--strict` gives exit code 1 also for warnings. `--help` shows all options.

## Front matter in short

Front matter is the block with `---` at the start of an article:

```yaml
---
title: All Markdown elements
description: Each element that the converter knows, on one page.
date: 2026-12-17
tags: [markdown, demo]
lang: en
---
```

| Field | Result |
|---|---|
| `title`, `description`, `date`, `tags`, `lang` | Required on a site: the build stops without them. Optional for the tool |
| `draft: false` (default) | The page is made |
| `draft: true` | The page is not made |

Security: dangerous HTML in a `.md` article is removed. An `.mdx` file and the option `--html trusted` are not cleaned: use them only for your own texts.

## Program structure

The diagrams (packages, modules, data model, build, run mode) are in [README_FULL.md](AND5_MAIN/docs/README_FULL.md#program-structure).

## Exit codes

| Code | Meaning |
|---|---|
| `0` | All pages converted, or all checks passed |
| `1` | A page failed, a warning with `--strict`, or a check failed |
| `2` | Wrong arguments, or input not found |

## License

MIT License. Copyright (c) 2026 Andrey Naralchuk. See [LICENSE](LICENSE). The fonts Inter and Fragment Mono have the SIL Open Font License 1.1.
